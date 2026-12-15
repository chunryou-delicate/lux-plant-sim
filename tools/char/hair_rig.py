# -*- coding: utf-8 -*-
"""주인공 긴 생머리 — 머리카락 뼈 + 중력 굽기 + 줄무늬 지우기 (char A1 · 친구 시험판 12-16) — 크레딧 0.

쓰기  python tools/char/hair_rig.py <hero2.glb> <나갈.glb> [--report] [--sheet=<사진.png>]
      (나갈 파일이 이미 있으면 멈춘다 — 덮지 않는다)

■ 무엇이 문제였나 (12-15 총괄 · 게임 안 사진 tools/char/probe_hair_shots.mjs)
  ① 머리 정점 16,167개가 Head 한 뼈에 99.9% 묶여 있다. 얼굴 아래로 늘어진 부분(y 0.50~0.80)도 머리를 따라 통째로 돈다
     ⇒ 숙이면(crouch · inspect) 뒷머리가 판자처럼 뒤로 뻗는다.
  ② Meshy 자동 UV 라 머리 면이 작은 섬 수백 개다. 섬 가장자리에 피부·셔츠 색이 번져 게임 거리(밉맵)에서
     머리가 밝은 줄로 «조각»나 보인다.

■ 하는 일
  1) 머리 둘레 일곱 가닥(앞 좌우 FL·FR · 옆 SL·SR · 뒤 BL·B·BR) × 2마디 뼈를 Head 밑에 더한다.
     뿌리 = 귀 높이(Y_PIV) 의 머리 고리 — 그 위(두피)는 Head 그대로, 아래로 늘어진 부분만 가닥 뼈로 옮긴다.
     무게: 높이 s 로 Head→1마디→2마디, 각도로 이웃 가닥 둘을 섞는다(앞 가닥은 앞 가닥만).
     같은 자리 겹 정점(UV 이음)은 함께 옮긴다 — 안 그러면 움직일 때 금이 간다.
     몸짓 무게(_JOINTS_EMOTE)도 같은 무게로 — 머리는 팔을 안 따라간다.
  2) 클립 열넷마다 «아래로 늘어뜨린» 회전을 구워 트랙으로 싣는다(게임은 프레임마다 계산 안 함 · 폰 부담 0).
     · 머리의 «아래» 축 RH·(0,-1,0) 을 세계 아래(중력)로 돌리는 회전 S(가닥 모두 같은 S · 뿌리만 다름)
     · 세기 GRAV(머리를 조금은 따른다) · 최대 MAX_SWING 도
     · ⛔ 가슴 뼈(Spine)의 등 쪽 법선 nb 로 «등 뒤로 BACK_LIM 넘게» 못 간다 — 누우면 매트리스 · 가슴 안으로 안 파고든다
     · 1마디 SPLIT 몫 · 2마디 나머지(끝으로 갈수록 더 늘어진다)
     · 게임처럼 .scale 트랙은 빼고 잰다(v2_hero prepare 와 같다)
  3) 머리 섬(머리색 면이 ISLAND_FR 넘는 UV 섬) 면의 UV 를 텍스처 안 넓은 단색 머리 자리 한 점으로 옮긴다
     ⇒ 번짐 줄이 사라진다. 옷 여섯 벌 그림에서도 그 자리가 머리색인 점만 고른다.
  4) 앞 옆머리 끝이 안으로 굽은 것(뿔 꼴) — straighten_locks: 늘어진 앞 가닥의 아래 정점을 위쪽 결 따라 편다.

■ 관문
  ① 바인드(클립 없음)에서 새 무게로 푼 정점 = 원래 정점(1e-5 m)
  ② 서 있을 때(idle 0초) 머리 정점이 원래보다 GATE_IDLE_CM 넘게 안 움직인다
  ③ 머리 섬 밖 정점의 UV·무게는 그대로(바이트 같음)
"""
import io
import json
import os
import sys

import numpy as np
from PIL import Image

R = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, R)
from strip_stray_parts import read_glb, write_glb, acc_array, base_color_image  # noqa: E402
from diet_hero2 import add_acc, prune_accessors  # noqa: E402
from build_hero2 import compact  # noqa: E402
from glb_pose_shot import quat_to_mat  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(R))
OUTFIT_DIR = os.path.join(ROOT, 'assets', 'v2', 'char', 'outfit')

Y_PIV = 0.80          # 뿌리 높이(귀) — 바인드 · 파일 단위 m(키 1.40)
Y_MID = 0.67          # 1마디 → 2마디
Y_END = 0.53          # 머리 끝
BLEND_TOP = 0.06      # 뿌리 위로 이만큼 Head 와 섞는다
CHAINS = [('FL', 30.0), ('FR', -30.0), ('SL', 100.0), ('SR', -100.0), ('BL', 145.0), ('BR', -145.0), ('B', 180.0)]
FRONT_MAX = 68.0      # |각| 이 이보다 작으면 앞 가닥(그쪽 것만)
GRAV = 0.85           # 중력 세기(1 = 완전히 아래로)
MAX_SWING = 80.0      # 도
BACK_LIM = 0.25       # 등 법선 쪽 성분 상한(≈14°)
HEAD_LIM = 0.05       # 머리 안쪽 성분 상한 — 가닥 자리의 «머리 밖» 법선 반대쪽으로 거의 못 간다
SPLIT = 0.6           # 1마디 몫
HAIR_RGB = np.array([92.0, 74.0, 76.0])
ISLAND_FR = 0.8
GATE_IDLE_CM = 1.5


def norm(v):
    return v / max(1e-12, np.linalg.norm(v))


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def rot_between(a, b):
    """a 를 b 로 돌리는 최소 회전(3x3)."""
    a, b = norm(a), norm(b)
    v = np.cross(a, b); c = float(np.dot(a, b)); s = np.linalg.norm(v)
    if s < 1e-9:
        return np.eye(3)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + K + K @ K * ((1 - c) / (s * s))


def axis_angle(Rm):
    c = np.clip((np.trace(Rm) - 1) / 2, -1, 1); th = np.arccos(c)
    if th < 1e-9:
        return np.array([1.0, 0, 0]), 0.0
    ax = np.array([Rm[2, 1] - Rm[1, 2], Rm[0, 2] - Rm[2, 0], Rm[1, 0] - Rm[0, 1]]) / (2 * np.sin(th))
    return norm(ax), th


def rot_aa(ax, th):
    ax = norm(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]])
    return np.eye(3) + np.sin(th) * K + (1 - np.cos(th)) * K @ K


def cone(t, n, c, fallback):
    """t·n ≤ c 인 단위 벡터 중 t 에 가장 가까운 것(고깔 경계로 옮김). t 가 n 과 나란하면 fallback 쪽으로."""
    if float(np.dot(t, n)) <= c:
        return t
    p = t - np.dot(t, n) * n
    if np.linalg.norm(p) < 1e-3:
        p = fallback - np.dot(fallback, n) * n
        if np.linalg.norm(p) < 1e-3:
            return t
    return norm(c * n + np.sqrt(max(0.0, 1 - c * c)) * norm(p))


def mat_to_quat(m):
    t = np.trace(m)
    if t > 0:
        s = np.sqrt(t + 1.0) * 2; w = 0.25 * s
        x = (m[2, 1] - m[1, 2]) / s; y = (m[0, 2] - m[2, 0]) / s; z = (m[1, 0] - m[0, 1]) / s
    elif m[0, 0] > m[1, 1] and m[0, 0] > m[2, 2]:
        s = np.sqrt(1.0 + m[0, 0] - m[1, 1] - m[2, 2]) * 2; w = (m[2, 1] - m[1, 2]) / s
        x = 0.25 * s; y = (m[0, 1] + m[1, 0]) / s; z = (m[0, 2] + m[2, 0]) / s
    elif m[1, 1] > m[2, 2]:
        s = np.sqrt(1.0 + m[1, 1] - m[0, 0] - m[2, 2]) * 2; w = (m[0, 2] - m[2, 0]) / s
        x = (m[0, 1] + m[1, 0]) / s; y = 0.25 * s; z = (m[1, 2] + m[2, 1]) / s
    else:
        s = np.sqrt(1.0 + m[2, 2] - m[0, 0] - m[1, 1]) * 2; w = (m[1, 0] - m[0, 1]) / s
        x = (m[0, 2] + m[2, 0]) / s; y = (m[1, 2] + m[2, 1]) / s; z = 0.25 * s
    q = np.array([x, y, z, w]); return q / np.linalg.norm(q)


def rot_of(M):
    """4x4 의 회전(열 길이로 나눈다 · Armature 0.01 배율)."""
    R3 = M[:3, :3].copy()
    return R3 / np.linalg.norm(R3, axis=0)[None, :]


def trs_m(t, q, s):
    M = np.eye(4); M[:3, :3] = quat_to_mat(q) * np.asarray(s)[None, :]; M[:3, 3] = t; return M


class Rig:
    def __init__(self, js, bn):
        self.js, self.bn = js, bn
        self.parent = {}
        for i, nd in enumerate(js['nodes']):
            for c in nd.get('children', []):
                self.parent[c] = i
        self.order = []
        seen = set()

        def visit(i):
            if i in seen:
                return
            if i in self.parent:
                visit(self.parent[i])
            seen.add(i); self.order.append(i)
        for i in range(len(js['nodes'])):
            visit(i)
        self.byname = {nd.get('name'): i for i, nd in enumerate(js['nodes'])}

    def rest_local(self, i):
        nd = self.js['nodes'][i]
        if 'matrix' in nd:
            return np.array(nd['matrix']).reshape(4, 4).T
        return trs_m(nd.get('translation', [0, 0, 0]), nd.get('rotation', [0, 0, 0, 1]), nd.get('scale', [1, 1, 1]))

    def world(self, local):
        W = {}
        for i in self.order:
            W[i] = local[i] if i not in self.parent else W[self.parent[i]] @ local[i]
        return W

    def chans(self, an):
        key = id(an)
        if not hasattr(self, '_ch'):
            self._ch = {}
        if key not in self._ch:
            out = []
            for ch in an['channels']:
                p = ch['target']['path']
                if p == 'scale':
                    continue
                s = an['samplers'][ch['sampler']]
                out.append((ch['target']['node'], p, acc_array(self.js, self.bn, s['input']).ravel().astype(np.float64),
                            acc_array(self.js, self.bn, s['output']).astype(np.float64)))
            self._ch[key] = out
        return self._ch[key]

    def clip_locals(self, an, t):
        """클립 시각 t 의 지역 행렬(.scale 트랙은 뺀다 — 게임과 같게)."""
        js = self.js
        L = {i: self.rest_local(i) for i in range(len(js['nodes']))}
        tr, ro = {}, {}
        for node, p, T, V in self.chans(an):
            ch = {'target': {'node': node}}
            if t <= T[0]:
                v = V[0]
            elif t >= T[-1]:
                v = V[-1]
            else:
                k = int(np.searchsorted(T, t) - 1); a = (t - T[k]) / max(1e-9, T[k + 1] - T[k])
                v0, v1 = V[k].astype(np.float64), V[k + 1].astype(np.float64)
                if p == 'rotation' and np.dot(v0, v1) < 0:
                    v1 = -v1
                v = v0 * (1 - a) + v1 * a
                if p == 'rotation':
                    v = v / np.linalg.norm(v)
            (tr if p == 'translation' else ro)[ch['target']['node']] = np.asarray(v, np.float64)
        for i in set(tr) | set(ro):
            nd = js['nodes'][i]
            L[i] = trs_m(tr.get(i, nd.get('translation', [0, 0, 0])), ro.get(i, nd.get('rotation', [0, 0, 0, 1])), nd.get('scale', [1, 1, 1]))
        return L


def tex_of(js, bn):
    im = base_color_image(js); bv = js['bufferViews'][im['bufferView']]
    o = bv.get('byteOffset', 0)
    return np.asarray(Image.open(io.BytesIO(bytes(bn[o:o + bv['byteLength']]))).convert('RGB'), np.float64)


def sampler(tex):
    H, W = tex.shape[:2]

    def f(uv):
        x = np.clip((uv[:, 0] % 1) * W, 0, W - 1).astype(int); y = np.clip((uv[:, 1] % 1) * H, 0, H - 1).astype(int)
        return tex[y, x]
    return f


def hair_faces(P, UV, F, tex):
    """머리색 «식구»(밝은 번짐 줄 포함) 면 · 머리 섬(UV 섬 중 식구 면이 ISLAND_FR 넘는 섬) 면."""
    c = sampler(tex)(UV[F].mean(1)); rg = c[:, 0] - c[:, 1]; bg = c[:, 2] - c[:, 1]; br = c.mean(1)
    fam = (rg >= 6) & (rg <= 32) & (bg >= -8) & (bg <= 14) & (br < 175)
    par = np.arange(len(P))

    def find(a):
        while par[a] != a:
            par[a] = par[par[a]]; a = par[a]
        return a
    for f in F:
        r0 = find(f[0])
        for v in f[1:]:
            r = find(v)
            if r != r0:
                par[r] = r0
    root = np.array([find(i) for i in range(len(P))])
    isl, inv = np.unique(root[F[:, 0]], return_inverse=True)
    frac = np.bincount(inv, weights=fam.astype(float), minlength=len(isl)) / np.bincount(inv, minlength=len(isl))
    return fam, frac[inv] >= ISLAND_FR


def flat_hair_uv(tex, others, want):
    """모든 그림(바탕 + 옷 여섯)에서 9x9 가 고르게 머리색인 점 중 want 에 가장 가까운 점의 UV."""
    H, W = tex.shape[:2]
    imgs = [tex] + others
    ok = np.ones((H, W), bool); score = np.zeros((H, W))
    from numpy.lib.stride_tricks import sliding_window_view as swv
    for im in imgs:
        d = np.linalg.norm(im - HAIR_RGB[None, None, :], axis=2)
        dp = np.pad(d, 4, mode='edge')
        mx = swv(dp, (9, 9)).max(axis=(2, 3))
        ok &= mx < 22
        score += np.linalg.norm(im - want[None, None, :], axis=2)
    score[~ok] = 1e9
    y, x = np.unravel_index(np.argmin(score), score.shape)
    if score[y, x] >= 1e9:
        raise SystemExit('⛔ 모든 그림에서 고른 머리색 자리를 못 찾았다')
    return np.array([(x + 0.5) / W, (y + 0.5) / H]), [im[y, x] for im in imgs]


def uv_fix(tex, UV, F, P, island):
    """머리 섬 면의 UV 를 단색 머리 한 점으로. 섬은 정점 번호로 이어진 덩이라 섬 밖 면과 정점을 안 나눈다 — 정점을 쪼갤 일이 없다."""
    others = []
    for fn in sorted(os.listdir(OUTFIT_DIR)):
        if fn.endswith('.jpg'):
            im = np.asarray(Image.open(os.path.join(OUTFIT_DIR, fn)).convert('RGB'), np.float64)
            if im.shape[:2] != tex.shape[:2]:
                im = np.asarray(Image.fromarray(im.astype(np.uint8)).resize(tex.shape[1::-1], Image.BILINEAR), np.float64)
            others.append(im)
    smp = sampler(tex)
    fi = np.where(island)[0]
    rng = np.random.default_rng(1)
    bc = rng.random((len(fi), 3)); bc /= bc.sum(1, keepdims=True)
    uvs = np.einsum('nk,nkc->nc', bc, UV[F[fi]])
    want = smp(uvs).mean(0)                       # 지금 머리 섬의 평균 빛(번짐 포함) — 밝기를 지킨다
    uv0, cols = flat_hair_uv(tex, others, want)
    print('■ 단색 머리 자리 UV %s · 지금 평균 %s · 그림 %d장 그 점 %s' % (np.round(uv0, 4), np.round(want), len(cols),
          sorted(set(tuple(int(v) for v in np.round(c)) for c in cols))))
    UVn = UV.copy()
    vI = np.unique(F[island].ravel())
    UVn[vI] = uv0
    # 관문 ③ — 섬 밖 정점은 그대로 · 섬 정점을 섬 밖 면이 안 쓴다
    outside = np.ones(len(P), bool); outside[vI] = False
    if np.any(UVn[outside] != UV[outside]):
        raise SystemExit('⛔ 관문 ③ — 섬 밖 UV 가 바뀌었다')
    used_out = np.zeros(len(P), bool); used_out[F[~island].ravel()] = True
    if np.any(used_out[vI]):
        raise SystemExit('⛔ 관문 ③ — 섬 정점을 섬 밖 면이 같이 쓴다(쪼개야 한다)')
    print('■ UV 옮긴 정점 %d(머리 섬 면 %d)' % (len(vI), island.sum()))
    return UVn, uv0


def weld_groups(P):
    q = np.round(P / 1e-5).astype(np.int64)
    _, inv = np.unique(q, axis=0, return_inverse=True)
    return inv.ravel()


def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    o = dict(x[2:].split('=', 1) if '=' in x else (x[2:], '1') for x in sys.argv[1:] if x.startswith('--'))
    src, dst = a[0], a[1]
    report = 'report' in o
    if not report and os.path.exists(dst):
        raise SystemExit('⛔ 나갈 파일이 이미 있다(덮지 않는다): ' + dst)
    js, bn = read_glb(src)
    rig = Rig(js, bn)
    pr = js['meshes'][0]['primitives'][0]; A = pr['attributes']
    P = acc_array(js, bn, A['POSITION']).astype(np.float64)
    UV = acc_array(js, bn, A['TEXCOORD_0']).astype(np.float64)
    F = acc_array(js, bn, pr['indices']).reshape(-1, 3).astype(np.int64)
    J0 = acc_array(js, bn, A['JOINTS_0']).astype(np.int64); W0 = acc_array(js, bn, A['WEIGHTS_0']).astype(np.float64)
    JE = acc_array(js, bn, A['_JOINTS_EMOTE']).astype(np.int64); WE = acc_array(js, bn, A['_WEIGHTS_EMOTE']).astype(np.float64)
    sk = js['skins'][0]; joints = list(sk['joints'])
    jn = [js['nodes'][j]['name'] for j in joints]
    iH = jn.index('Head'); nH = joints[iH]; nS = rig.byname['Spine']
    tex = tex_of(js, bn)

    # ── 1) 머리 면 · 늘어진 머리 정점 ──
    fam, island = hair_faces(P, UV, F, tex)
    hair_f = fam | island
    hv = np.zeros(len(P), bool); hv[F[hair_f].ravel()] = True
    headw = np.zeros(len(P))
    for k in range(4):
        headw += np.where(J0[:, k] == iH, W0[:, k], 0)
    sel = hv & (headw >= 0.6) & (P[:, 1] < Y_PIV + BLEND_TOP + 0.02)
    g = weld_groups(P)
    grp_on = np.zeros(g.max() + 1, bool); grp_on[g[sel]] = True
    sel = grp_on[g] & (P[:, 1] < Y_PIV + BLEND_TOP + 0.02)
    print('■ 머리 면 %d(식구 %d · 섬 %d) · 늘어진 머리 정점 %d' % (hair_f.sum(), fam.sum(), island.sum(), sel.sum()))
    if 'uv-only' in o:
        # 첫 덩이(총괄 12-16 «줄무늬 먼저») — 뼈·무게·클립은 그대로, UV 만
        UVn, uv0 = uv_fix(tex, UV, F, P, island)
        if report:
            print('(--report: 쓰지 않음)')
            return
        A['TEXCOORD_0'] = add_acc(js, bn, UVn.astype(np.float32), 'VEC2')
        ex = js['scenes'][js.get('scene', 0)].setdefault('extras', {})
        ex['hairFlat'] = {'flatHairUV': [float(uv0[0]), float(uv0[1])], 'src': os.path.basename(src), 'islandFr': ISLAND_FR}
        finish(js, bn, dst, 0)
        return

    # ── 가닥 뿌리 · 마디 자리(바인드 · 파일 m) ──
    Q = P[sel]; ang = np.degrees(np.arctan2(Q[:, 0], Q[:, 2]))

    def ring(phi, y0, y1):
        d = (ang - phi + 540) % 360 - 180
        m = (np.abs(d) < 18) & (Q[:, 1] >= y0) & (Q[:, 1] <= y1)
        if m.sum() < 10:
            r = 0.28
        else:
            r = float(np.median(np.hypot(Q[m, 0], Q[m, 2]))) * 0.9
        ph = np.radians(phi)
        return np.array([r * np.sin(ph), 0.0, r * np.cos(ph)])
    chains = []
    for nm, phi in CHAINS:
        p1 = ring(phi, Y_PIV - 0.03, Y_PIV + 0.03); p1[1] = Y_PIV
        p2 = ring(phi, Y_MID - 0.03, Y_MID + 0.03); p2[1] = Y_MID
        p3 = ring(phi, Y_END - 0.01, Y_END + 0.06); p3[1] = Y_END
        chains.append((nm, phi, p1, p2, p3))
        print('  가닥 %-2s %+6.0f° 뿌리 %s 마디 %s' % (nm, phi, np.round(p1, 3), np.round(p2, 3)))

    # ── 2) 뼈 더하기(Head 밑 · 지역 회전 0 · 바인드 = 노드 쉼) ──
    Lr = {i: rig.rest_local(i) for i in range(len(js['nodes']))}
    Wr = rig.world(Lr)
    ibm_old = acc_array(js, bn, sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1).astype(np.float64)
    # 노드 쉼 자세 = 바인드인가(관문 0) — 아니면 굽기 기준이 어긋난다
    err = max(np.abs(Wr[j] @ ibm_old[k] - np.eye(4)).max() for k, j in enumerate(joints))
    print('■ 쉼 = 바인드 오차 %.2e' % err)
    if err > 1e-3:
        raise SystemExit('⛔ 노드 쉼 자세가 바인드가 아니다')
    new_nodes, new_ibm, bone_of = [], [], {}
    for nm, phi, p1, p2, p3 in chains:
        prev, Wprev = nH, Wr[nH]
        for k, p in ((1, p1), (2, p2)):
            loc = np.linalg.inv(Wprev) @ np.append(p, 1.0)
            idx = len(js['nodes']) + len(new_nodes)
            new_nodes.append({'name': 'Hair%s%d' % (nm, k), 'translation': [float(v) for v in loc[:3]]})
            Lp = np.eye(4); Lp[:3, 3] = loc[:3]
            Wme = Wprev @ Lp
            new_ibm.append(np.linalg.inv(Wme))
            (js['nodes'][prev].setdefault('children', [])).append(idx) if prev < len(js['nodes']) else new_nodes[prev - len(js['nodes'])].setdefault('children', []).append(idx)
            bone_of[(nm, k)] = (len(joints), idx, Wme)
            joints.append(idx)
            prev, Wprev = idx, Wme
    js['nodes'].extend(new_nodes)
    rig = Rig(js, bn)
    print('■ 뼈 %d → %d' % (len(sk['joints']), len(joints)))

    # ── 무게 ──
    s = (Y_PIV - P[:, 1]) / (Y_PIV - Y_END)
    a_in = smooth(-BLEND_TOP / (Y_PIV - Y_END), 0.06, s); c2 = smooth(0.35, 0.72, s)
    wH = 1 - a_in; w1 = a_in * (1 - c2); w2 = c2
    angv = np.degrees(np.arctan2(P[:, 0], P[:, 2]))
    NJ = np.zeros((len(P), 4), np.int64); NW = np.zeros((len(P), 4))
    back = [(nm, (phi + 360) % 360) for nm, phi in CHAINS if nm[0] != 'F']
    back.sort(key=lambda e: e[1])          # SL 100 · BL 145 · B 180 · BR 215 · SR 260
    for i in np.where(sel)[0]:
        ph = angv[i]
        if abs(ph) < FRONT_MAX:
            mix = [('FL' if ph >= 0 else 'FR', 1.0)]
        else:
            u = (ph + 360) % 360
            u = min(max(u, back[0][1]), back[-1][1])
            for k in range(len(back) - 1):
                if back[k][1] <= u <= back[k + 1][1]:
                    t = (u - back[k][1]) / (back[k + 1][1] - back[k][1])
                    mix = [(back[k][0], 1 - t), (back[k + 1][0], t)]
                    break
        inf = {iH: wH[i]}
        for nm, cw in mix:
            inf[bone_of[(nm, 1)][0]] = inf.get(bone_of[(nm, 1)][0], 0) + cw * w1[i]
            inf[bone_of[(nm, 2)][0]] = inf.get(bone_of[(nm, 2)][0], 0) + cw * w2[i]
        top = sorted(((v, k) for k, v in inf.items() if v > 1e-4), reverse=True)[:4]
        ssum = sum(v for v, _ in top)
        for k, (v, j) in enumerate(top):
            NJ[i, k] = j; NW[i, k] = v / ssum
    J0n, W0n, JEn, WEn = J0.copy(), W0.copy(), JE.copy(), WE.copy()
    for Jx, Wx in ((J0n, W0n), (JEn, WEn)):
        Jx[sel] = NJ[sel]; Wx[sel] = NW[sel]

    # 관문 ① — 바인드에서 새 무게로 푼 정점 = 원래
    ibm_all = np.concatenate([ibm_old, np.stack(new_ibm)])
    Wr2 = rig.world({i: rig.rest_local(i) for i in range(len(js['nodes']))})
    JM = np.stack([Wr2[j] @ ibm_all[k] for k, j in enumerate(joints)])
    Ph = np.concatenate([P, np.ones((len(P), 1))], 1)

    def skin(JM, Jx, Wx, idx):
        out = np.zeros((len(idx), 3))
        for k in range(4):
            out += Wx[idx, k:k + 1] * np.einsum('nij,nj->ni', JM[Jx[idx, k]], Ph[idx])[:, :3]
        return out
    idx = np.where(sel)[0]
    g1 = np.abs(skin(JM, J0n, W0n, idx) - P[idx]).max()
    print('■ 관문 ① 바인드 정점 차 %.2e m' % g1)
    if g1 > 1e-5:
        raise SystemExit('⛔ 관문 ① — 새 뼈의 바인드가 어긋났다')

    # ── 3) 중력 굽기 ──
    RHb = rot_of(Wr2[nH]); RSb = rot_of(Wr2[nS])
    down = np.array([0.0, -1.0, 0.0])
    added = 0
    report_rows = []
    for an in js['animations']:
        hc = next(c for c in an['channels'] if c['target']['node'] == nH and c['target']['path'] == 'rotation')
        tin = an['samplers'][hc['sampler']]['input']
        T = acc_array(js, bn, tin).ravel().astype(np.float64)
        Qs = {key: [] for key in bone_of}
        worst = 0.0
        for t in T:
            L = rig.clip_locals(an, t)
            Wt = rig.world(L)
            RH = rot_of(Wt[nH]) @ RHb.T               # 머리 변형(바인드 → 지금 · 모델 공간)
            RS = rot_of(Wt[nS]) @ RSb.T
            d = RH @ down
            nb = RS @ np.array([0.0, 0.0, -1.0])
            RHw = rot_of(Wt[nH])
            for nm, phi, *_ in chains:
                ph = np.radians(phi)
                out = RH @ np.array([np.sin(ph), 0.0, np.cos(ph)])     # 그 가닥 자리의 «머리 밖» 쪽
                tgt = down.copy()
                for _ in range(3):
                    tgt = cone(tgt, nb, BACK_LIM, d)               # 등 뒤(매트리스 · 가슴 안)로 못 간다
                    tgt = cone(tgt, -out, HEAD_LIM, d)             # 머리 안으로 못 간다 — 누우면 앞 가닥이 얼굴 옆으로
                S = rot_between(d, tgt)
                ax, th = axis_angle(S)
                th = min(th * GRAV, np.radians(MAX_SWING))
                worst = max(worst, np.degrees(th))
                S1 = rot_aa(ax, th * SPLIT); S2 = rot_aa(ax, th * (1 - SPLIT))
                Q1 = RHw.T @ S1 @ RHw                  # 1마디 지역 회전(부모 Head 틀)
                R1w = RHw @ Q1
                Q2 = R1w.T @ S2 @ R1w                  # 2마디 지역 회전(부모 1마디 틀)
                Qs[(nm, 1)].append(mat_to_quat(Q1)); Qs[(nm, 2)].append(mat_to_quat(Q2))
        for key, ql in Qs.items():
            q = np.array(ql)
            for k in range(1, len(q)):
                if np.dot(q[k], q[k - 1]) < 0:
                    q[k] = -q[k]
            if not report:
                oi = add_acc(js, bn, q.astype(np.float32), 'VEC4')
                an['samplers'].append({'input': tin, 'output': oi, 'interpolation': 'LINEAR'})
                an['channels'].append({'sampler': len(an['samplers']) - 1, 'target': {'node': bone_of[key][1], 'path': 'rotation'}})
                added += 1
        report_rows.append((an['name'], len(T), worst))
    for nm_, n_, w_ in report_rows:
        print('  클립 %-12s 키 %4d · 가장 크게 돈 각 %5.1f°' % (nm_, n_, w_))

    # ── 4) 줄무늬 — 머리 섬 UV 를 단색 머리 한 점으로 ──
    UVn, uv0 = uv_fix(tex, UV, F, P, island)

    if report:
        print('(--report: 쓰지 않음)')
        return
    # ── 쓰기 ──
    A['TEXCOORD_0'] = add_acc(js, bn, UVn.astype(np.float32), 'VEC2')
    A['JOINTS_0'] = add_acc(js, bn, J0n.astype(np.uint8), 'VEC4', comp=5121)
    A['WEIGHTS_0'] = add_acc(js, bn, W0n.astype(np.float32), 'VEC4')
    A['_JOINTS_EMOTE'] = add_acc(js, bn, JEn.astype(np.uint8), 'VEC4', comp=5121)
    A['_WEIGHTS_EMOTE'] = add_acc(js, bn, WEn.astype(np.float32), 'VEC4')
    ibm_out = ibm_all.transpose(0, 2, 1).reshape(-1, 16).astype(np.float32)
    sk['inverseBindMatrices'] = add_acc(js, bn, ibm_out, 'MAT4')
    sk['joints'] = joints
    ex = js['scenes'][js.get('scene', 0)].setdefault('extras', {})
    ex['hairRig'] = {'chains': [c[0] for c in CHAINS], 'yPiv': Y_PIV, 'grav': GRAV, 'maxSwing': MAX_SWING,
                     'backLim': BACK_LIM, 'headLim': HEAD_LIM, 'split': SPLIT, 'flatHairUV': [float(uv0[0]), float(uv0[1])],
                     'src': os.path.basename(src)}
    finish(js, bn, dst, added)


def finish(js, bn, dst, added):
    prune_accessors(js)
    bn2 = compact(js, bn)
    write_glb(dst, js, bn2)
    print('■ 씀 %s (%d 바이트 · 트랙 %d 더함)' % (dst, os.path.getsize(dst), added))


if __name__ == '__main__':
    main()
