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
  5) (12-16 넷째) seam_fix — 가닥 무게가 머리 면 정점에만 가서 같은 정점을 쓰는 머리 밖 면이 늘어나던 것(잠든 사진 «검은 마름모»):
     머리 속 살색 조각(몸과 안 이어진 작은 덩이)은 가닥 무게로 · 몸(얼굴 · 목) 경계는 원래 무게에서 SEAM_TAPER 동안 섞는다. 깃발 --no-seam
  6) (12-16 넷째) ease_snap — idle 1.37~1.57초 고개 휙 돌림(얼굴 한 칸 10.5cm)을 neck·Head 시간 휨으로 편다(지나는 자세 · 창 끝 · 길이 그대로).
     깃발 --no-ease · --ease-idle=a,b,σ,끝섞기
  7) (12-16 넷째) despike — 중력 굽기 키가 한 칸 SNAP_DEG 넘게 뒤집히는 자리(inspect B 88°)를 앞뒤 SNAP_PAD 초 slerp 로. 깃발 --no-despike
     ⇒ --no-seam --no-ease --no-despike 면 r7(a172ec40)과 바이트까지 같다.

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
GRAV = 0.95           # 중력 세기(1 = 완전히 아래로) — 12-16 0.85 → 0.95(숙일 때 뒷머리 «판자»가 등 위로 처지게)
MAX_SWING = 150.0     # 도 — 12-16 80 → 150(crouch·inspect 는 머리가 80° 넘게 숙는다 · 80 에 걸려 판자로 남았다)
BACK_LIM = 0.25       # 등 법선 쪽 성분 상한(≈14°)
HEAD_LIM = 0.05       # 머리 안쪽 성분 상한 — 가닥 자리의 «머리 밖» 법선 반대쪽으로 거의 못 간다
SPLIT = 0.6           # 1마디 몫
HAIR_RGB = np.array([92.0, 74.0, 76.0])
ISLAND_FR = 0.8
GATE_IDLE_CM = 1.5
PATCH_MAX = 200       # 머리 속 살색 조각 — 머리 밖 면 덩이가 이 면 수 이하이고 머리뼈 정점과 이어지면 머리로 친다(seam_fix)
SEAM_TAPER = 0.03     # 몸(얼굴 · 목) 경계에서 가닥 무게를 0 → 1 로 늘리는 거리(m · 이음 따라)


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


SIT_LEAN = 12.0       # 도 — 앉기 클립에서 등을 뒤로 기댄다(Spine02) · 목이 SIT_NECK 몫만큼 되돌려 눈높이는 그대로
SIT_NECK = 1.0


def lean_clip(js, bn, rig, name, deg, counter):
    """총괄 12-16 «앉으면 의자 등받이 끝이 뒷머리를 뚫는다» — 게임에서 잰 반지하 의자(등받이 윗단 y 0.78~0.87 · 뒤끝 −0.24~−0.30)는
    머리 뿌리(Y_PIV · 앉으면 세계 0.76) «위»에 있어 머리뼈로는 못 민다. 등을 조금 뒤로 기대 머리 덩이를 뒤로 보내고(뒷면이 등받이를 덮게),
    목을 같은 각만큼 되돌려 얼굴 방향은 그대로 둔다. 클립 시작 0° → 끝 deg°(smoothstep) — 일어날 때 튀지 않게."""
    an = next((a for a in js['animations'] if a['name'] == name), None)
    if an is None or not deg:
        return
    rot = {c['target']['node']: c for c in an['channels'] if c['target']['path'] == 'rotation'}
    nS2, nN, nHip = rig.byname['Spine02'], rig.byname['neck'], rig.byname['Hips']
    for nd_ in (nS2, nN):
        if nd_ not in rot:
            raise SystemExit('⛔ %s 클립에 %s 회전 트랙이 없다' % (name, js['nodes'][nd_]['name']))
    dur = max(float(acc_array(js, bn, an['samplers'][c['sampler']]['input']).max()) for c in an['channels'])

    def redo(node, sgn):
        s = an['samplers'][rot[node]['sampler']]
        T = acc_array(js, bn, s['input']).ravel().astype(np.float64)
        Q = acc_array(js, bn, s['output']).astype(np.float64)
        out = []
        for t, q in zip(T, Q):
            W = rig.world(rig.clip_locals(an, t))
            Rp = rot_of(W[rig.parent[node]])
            ax = rot_of(W[nHip]) @ np.array([1.0, 0.0, 0.0]); ax[1] = 0.0; ax = norm(ax)   # 엉덩이 좌우 축(수평) — +x = 왼쪽
            D = rot_aa(ax, np.radians(deg) * smooth(0.0, dur, t) * sgn)
            out.append(mat_to_quat(Rp.T @ D @ Rp @ quat_to_mat(q)))
        q = np.array(out)
        for k in range(1, len(q)):
            if np.dot(q[k], q[k - 1]) < 0:
                q[k] = -q[k]
        s['output'] = add_acc(js, bn, q.astype(np.float32), 'VEC4')
        rig._ch = {}                                   # 클립 캐시 비움 — 다음 뼈는 바뀐 부모로 잰다
    W0 = rig.world(rig.clip_locals(an, dur)); h0 = W0[rig.byname['Head']][:3, 3].copy()
    redo(nS2, -1.0)                                    # +x 축 둘레 음의 각 = 위가 뒤(−z)로
    redo(nN, +counter)
    W1 = rig.world(rig.clip_locals(an, dur)); h1 = W1[rig.byname['Head']][:3, 3]
    f0 = rot_of(W0[rig.byname['Head']]) @ np.array([0, 0, 1.0]); f1 = rot_of(W1[rig.byname['Head']]) @ np.array([0, 0, 1.0])
    print('■ %s 기대기 %.1f° · 목 되돌림 %.2f — 끝 자세 Head 뼈 옮김 (%+.3f, %+.3f, %+.3f) m · 얼굴 방향 차 %.1f°' % (
        name, deg, counter, *(h1 - h0), np.degrees(np.arccos(np.clip(f0 @ f1, -1, 1)))))


EASE_IDLE = (1.25, 2.55, 0.20, 0.10)   # idle 고개 휙 돌림 펴기: 창 a~b 초(고개가 거의 멈춘 두 자리) · 빠르기 흐림 σ · 창 끝 섞기 폭(초)


def _samp(T, V, t, rot):
    if t <= T[0]:
        return V[0].copy()
    if t >= T[-1]:
        return V[-1].copy()
    k = int(np.searchsorted(T, t) - 1); a = (t - T[k]) / max(1e-9, T[k + 1] - T[k])
    v0, v1 = V[k], V[k + 1].copy()
    if rot and np.dot(v0, v1) < 0:
        v1 = -v1
    v = v0 * (1 - a) + v1 * a
    return v / np.linalg.norm(v) if rot else v


def ease_snap(js, bn, rig, name, nodes, a, b, sig, ramp):
    """총괄 12-16 «idle 1.40~1.50초 고개가 한 칸에 7~11cm 튐 — 0.3~0.5초에 걸쳐 펴라 · 처음과 끝 · 길이 그대로».
    재 보니 neck·Head 지역 회전이 1.27초(왼쪽 끝 · 거의 멈춤)에서 1.37~1.57초에 한 칸 20° 까지 휙 돌고 6° 로 떨어진다(골반은 그대로).
    ⇒ 고개가 지나는 자세들은 그대로 두고 «빠르기»만 편다 — 창 [a, b](고개가 거의 멈춘 두 자리) 안에서
       neck·Head 합친 회전의 각속도 v 를 σ 로 흐린 것과 섞어(창 끝 ramp 동안은 원래 그대로) 새 빠르기 u 를 만들고,
       창 안 합(∫u = ∫v)을 맞춰 시간 휨 w = Cv⁻¹(Cu) 를 얻는다 ⇒ w(a)=a · w(b)=b · 창 밖 키 · 클립 길이 그대로.
       새 키(창 안) = 옛 트랙을 w(t) 에서 읽은 값. 다른 뼈(몸 · 다리)는 안 건드린다 ⇒ 발 미끄러짐 없음."""
    from scipy.ndimage import gaussian_filter1d
    an = next((x for x in js['animations'] if x['name'] == name), None)
    if an is None:
        return
    ids = [rig.byname[n] for n in nodes]
    chs = [c for c in an['channels'] if c['target']['node'] in ids and c['target']['path'] in ('rotation', 'translation')]
    data = {}
    for c in chs:
        s = an['samplers'][c['sampler']]
        data[(c['target']['node'], c['target']['path'])] = (acc_array(js, bn, s['input']).ravel().astype(np.float64),
                                                          acc_array(js, bn, s['output']).astype(np.float64), c)
    dt = 1.0 / 240
    tg = np.arange(a, b + dt * 0.5, dt)

    def comp(t):
        R = np.eye(3)
        for i in ids:
            T, V, _ = data[(i, 'rotation')]
            R = R @ quat_to_mat(_samp(T, V, t, True))
        return R
    Rs = [comp(t) for t in tg]
    v = np.array([np.arccos(np.clip((np.trace(Rs[k].T @ Rs[k + 1]) - 1) / 2, -1, 1)) for k in range(len(tg) - 1)]) / dt
    v = np.r_[v, v[-1]]
    ub = gaussian_filter1d(v, sig / dt, mode='nearest')
    r = smooth(a, a + ramp, tg) * (1 - smooth(b - ramp, b, tg))
    kf = np.trapezoid(r * v, tg) / max(1e-12, np.trapezoid(r * ub, tg))
    u = (1 - r) * v + r * kf * ub
    Cv = np.r_[0, np.cumsum((v[1:] + v[:-1]) / 2 * dt)] + 1e-9 * (tg - a)
    Cu = np.r_[0, np.cumsum((u[1:] + u[:-1]) / 2 * dt)]
    Cu *= Cv[-1] / Cu[-1]
    warp = lambda t: float(np.interp(np.interp(t, tg, Cu), Cv, tg))
    before = np.degrees(v.max() / 30)
    for (node, path), (T, V, c) in data.items():
        Vn = V.copy()
        for k, t in enumerate(T):
            if a < t < b:
                Vn[k] = _samp(T, V, warp(t), path == 'rotation')
        if path == 'rotation':
            for k in range(1, len(Vn)):
                if np.dot(Vn[k], Vn[k - 1]) < 0:
                    Vn[k] = -Vn[k]
        an['samplers'][c['sampler']]['output'] = add_acc(js, bn, Vn.astype(np.float32), 'VEC4' if path == 'rotation' else 'VEC3')
    rig._ch = {}
    print('■ %s 고개 빠르기 펴기 %.2f~%.2fs σ %.2fs — neck·Head 합친 회전 1/30초당 최대 %.1f° → %.1f°' % (
        name, a, b, sig, before, np.degrees(u.max() / 30)))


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


EYE_X, EYE_HX, EYE_Y, EYE_HY, EYE_Z = 0.125, 0.10, 0.967, 0.065, 0.12   # 눈 상자(|x| 중심 · 반폭 · y 중심 · 반높이 · 앞 z>)


def hair_faces(P, UV, F, tex, headw=None):
    """머리색 «식구»(밝은 번짐 줄 포함) 면 · 머리 섬(UV 섬 중 식구 면이 ISLAND_FR 넘는 섬) 면.
    headw(정점마다 머리뼈 무게)를 주면 섬 평균이 0.5 아래인 섬은 머리가 아니다 — 12-16 첫 덩이(888f2627)가
    팔·손·다리·발의 작은 갈색 섬 79 정점까지 머리색 단색으로 옮겼다(옷 그림의 그 자리 색이 사라진다)."""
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
    cnt = np.bincount(inv, minlength=len(isl))
    frac = np.bincount(inv, weights=fam.astype(float), minlength=len(isl)) / cnt
    island = frac[inv] >= ISLAND_FR
    if headw is not None:
        hw = np.bincount(inv, weights=headw[F].mean(1), minlength=len(isl)) / cnt
        body = island & (hw[inv] < 0.5)
        if body.any():
            print('■ 머리색 섬이지만 몸에 붙은 섬 %d(면 %d · 정점 %d) — 머리로 안 친다' % (
                len(np.unique(inv[body])), body.sum(), len(np.unique(F[body].ravel()))))
        island &= hw[inv] >= 0.5
    # 눈 둘레 섬(속눈썹 · 눈꼬리 · 눈매 테)은 머리가 아니다 — 12-16 둘째 판(총괄 «잠든 얼굴이 긁힌 자국»): 첫 덩이가
    # 두 눈 상자 안에 통째로 든 작은 섬(면 369)을 머리 점으로 옮겨, 낮엔 속눈썹이 그림 대신 머리색 · 잘 때는 잠옷 그림으로 못 지웠다.
    Cf = P[F].mean(1)
    ineye = (np.abs(np.abs(Cf[:, 0]) - EYE_X) < EYE_HX) & (np.abs(Cf[:, 1] - EYE_Y) < EYE_HY) & (Cf[:, 2] > EYE_Z)
    eyefr = np.bincount(inv, weights=ineye.astype(float), minlength=len(isl)) / cnt
    eye = island & (eyefr[inv] >= 1.0)
    if eye.any():
        print('■ 머리색 섬이지만 눈 둘레에 통째로 든 섬 %d(면 %d) — 머리로 안 친다' % (len(np.unique(inv[eye])), eye.sum()))
    island &= ~eye
    return fam, island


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


BACK_PHI = 60.0       # 받침막: |각| 이 이 위(옆·뒤)만 — 앞 가닥(가슴 앞)은 안 막는다
BACK_TOP = 0.86       # 받침막 윗단(바인드 m) — 그 위는 두피라 막을 틈이 없다
BACK_DPHI, BACK_DY = 5.0, 0.015
BACK_IN = 0.004       # 안쪽 머리 면(5 백분위 반지름)에서 이만큼 더 안으로
BACK_BOT = 0.004      # 그 각의 머리 끝(3 백분위 y)에서 이만큼 위까지 — 10 백분위 +1.5cm 로는 아랫단 2~8cm 가 비어 흰 줄이 남았다(u3)


LOCK_PHI, LOCK_TOP = 80.0, 0.84   # 앞 옆머리 = |각| < 80° · y < 0.84 의 머리 정점(70~90° 가 모든 높이에서 비어 있어 깔끔히 갈린다)
LOCK_A, LOCK_B = 0.78, 0.70       # 펴기 섞임: 0.78 위는 그대로 · 0.70 아래는 다 편다
LOCK_Y0, LOCK_TIP_Y = 0.76, 0.56  # 곧은 선: 0.76 의 중심에서 끝(0.56) 목표점까지
LOCK_TIP = (0.185, 0.165)         # 끝 목표 (|x|, z) — 팔·가슴 앞 겉면(z 0.05~0.09)에서 7cm 앞 · 어깨 줄


def straighten_locks(P, hv):
    """친구 시험판 지시서 §1·§4: «앞 옆머리 두 가닥이 서 있을 때도 가슴 앞에서 안으로 굽어 떠 있다(뿔 꼴)» → 굽은 끝을 편다.
    재 보니 중심선이 y 0.80 x 0.21 → 끝 y 0.59 x 0.08(안으로 13cm) · z 0.21 → 0.275(앞으로 6cm).
    높이 조각마다 중심선을 재서 곧은 선(어깨 줄로 곧장 아래 · 조금 몸 쪽)까지 옮긴다 — 조각마다 평행 이동이라 가닥 굵기는 그대로.
    바인드 자리(POSITION)만 바꾼다. 무게는 그대로(Head)."""
    Pn = P.copy()
    ang = np.degrees(np.arctan2(P[:, 0], P[:, 2]))
    sel = hv & (np.abs(ang) < LOCK_PHI) & (P[:, 1] < LOCK_TOP)
    rep = []
    for sgn in (1.0, -1.0):
        L = np.where(sel & (np.sign(P[:, 0]) == sgn))[0]
        if len(L) < 50:
            raise SystemExit('⛔ 앞 가닥 정점이 너무 적다(%d)' % len(L))
        y = P[L, 1]
        ys = np.arange(y.min() + 0.0075, LOCK_TOP, 0.015)
        cx, cz, yy = [], [], []
        for yc in ys:
            m = np.abs(y - yc) < 0.0075
            if m.sum() >= 3:
                cx.append(P[L[m], 0].mean()); cz.append(P[L[m], 2].mean()); yy.append(yc)
        cx, cz, yy = np.array(cx), np.array(cz), np.array(yy)
        k = np.array([1.0, 2.0, 1.0]) / 4
        cxs = np.convolve(np.pad(cx, 1, mode='edge'), k, 'valid'); czs = np.convolve(np.pad(cz, 1, mode='edge'), k, 'valid')
        Cx = np.interp(y, yy, cxs); Cz = np.interp(y, yy, czs)
        S = np.array([np.interp(LOCK_Y0, yy, cxs), np.interp(LOCK_Y0, yy, czs)])
        E = np.array([sgn * LOCK_TIP[0], LOCK_TIP[1]])
        t = np.clip((LOCK_Y0 - y) / (LOCK_Y0 - LOCK_TIP_Y), 0, None)
        Tx = S[0] + (E[0] - S[0]) * t; Tz = S[1] + (E[1] - S[1]) * t
        w = smooth(LOCK_A, LOCK_B, y)     # 0.78 → 0 · 0.70 → 1
        Pn[L, 0] += w * (Tx - Cx); Pn[L, 2] += w * (Tz - Cz)
        d = np.hypot(w * (Tx - Cx), w * (Tz - Cz))
        tip = L[y < y.min() + 0.02]
        rep.append('%s 정점 %d · 가장 크게 옮김 %.1fcm · 끝 중심 전 (%+.3f, %+.3f) → 뒤 (%+.3f, %+.3f)' % (
            '왼' if sgn > 0 else '오른', len(L), d.max() * 100, P[tip, 0].mean(), P[tip, 2].mean(), Pn[tip, 0].mean(), Pn[tip, 2].mean()))
    for r in rep:
        print('■ 앞 가닥 펴기 ' + r)
    return Pn


def add_backing(P, F, island, J, W, JE, WE, uv0):
    """12-16 총괄 «등 뒤 세로 흰 줄 = 가닥 사이로 셔츠가 비치는 진짜 틈».
    늘어진 옆·뒷머리 안쪽에 머리색 받침막(격자)을 댄다 — 틈으로 보이는 것이 셔츠 대신 머리색이 된다.
    막 정점의 무게는 가장 가까운 머리 정점 것을 그대로(같이 움직인다). 바인드 자리에서 잰다."""
    vh = np.unique(F[island].ravel())
    Q = P[vh]
    ang = np.degrees(np.arctan2(Q[:, 0], Q[:, 2])); rad = np.hypot(Q[:, 0], Q[:, 2])
    keep = (np.abs(ang) >= BACK_PHI - BACK_DPHI) & (Q[:, 1] < BACK_TOP + BACK_DY)
    vh, Q, ang, rad = vh[keep], Q[keep], ang[keep], rad[keep]
    # 각을 0..360 으로 이어 놓는다(뒤 180 을 지나 감) — 60 … 180 … 300
    phis = np.arange(BACK_PHI, 360.0 - BACK_PHI + 1e-6, BACK_DPHI)
    angu = (ang + 360.0) % 360.0
    nr = int(np.ceil((BACK_TOP - 0.40) / BACK_DY)) + 1
    grid = -np.ones((len(phis), nr), np.int64)
    pos, src = [], []
    for ci, ph in enumerate(phis):
        dc = np.abs((angu - ph + 180.0) % 360.0 - 180.0)
        col = dc <= BACK_DPHI * 0.75
        if col.sum() < 12:
            continue
        ybot = float(np.percentile(Q[col, 1], 3)) + BACK_BOT
        ys = [BACK_TOP - k * BACK_DY for k in range(nr) if BACK_TOP - k * BACK_DY > ybot]
        ys.append(ybot)
        pr_ = np.radians(ph)
        for ri, y in enumerate(ys[:nr]):
            cell = col & (np.abs(Q[:, 1] - y) <= BACK_DY * 0.8)
            if cell.sum() < 4:
                continue
            r = float(np.percentile(rad[cell], 5)) - BACK_IN
            p = np.array([r * np.sin(pr_), y, r * np.cos(pr_)])
            grid[ci, ri] = len(pos); pos.append(p)
            k = np.argmin(np.sum((Q - p) ** 2, 1)); src.append(vh[k])
    pos = np.array(pos); src = np.array(src, np.int64)
    tris = []
    for ci in range(len(phis) - 1):
        for ri in range(nr - 1):
            a, b_, c, d = grid[ci, ri], grid[ci + 1, ri], grid[ci, ri + 1], grid[ci + 1, ri + 1]
            if min(a, b_, c, d) < 0:
                continue
            tris += [(a, c, b_), (b_, c, d)]
    tris = np.array(tris, np.int64)
    ph = np.arctan2(pos[:, 0], pos[:, 2])
    nrm = np.stack([np.sin(ph), np.zeros_like(ph), np.cos(ph)], 1)
    print('■ 받침막 정점 %d · 면 %d · 각 %d줄 · y %.3f~%.3f · 반지름 %.3f~%.3f' % (
        len(pos), len(tris), len(phis), pos[:, 1].min(), pos[:, 1].max(),
        np.hypot(pos[:, 0], pos[:, 2]).min(), np.hypot(pos[:, 0], pos[:, 2]).max()))
    return dict(P=pos, N=nrm, UV=np.tile(uv0, (len(pos), 1)), J=J[src], W=W[src], JE=JE[src], WE=WE[src], F=tris)


def append_mesh(js, bn, pr, base, add):
    """한 프리미티브 끝에 정점·면을 붙인다(속성 일곱 · uint16 색인 유지)."""
    A = pr['attributes']; n0 = len(base['P'])
    if set(A) != {'POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0', '_JOINTS_EMOTE', '_WEIGHTS_EMOTE'}:
        raise SystemExit('⛔ 모르는 속성이 있다: %s' % sorted(A))
    cat = {k: np.concatenate([base[k], add[k]]) for k in ('P', 'N', 'UV', 'J', 'W', 'JE', 'WE')}
    Fi = np.concatenate([base['F'], add['F'] + n0]).ravel()
    if Fi.max() >= 65535:
        raise SystemExit('⛔ 정점이 uint16 을 넘는다')
    A['POSITION'] = add_acc(js, bn, cat['P'].astype(np.float32), 'VEC3', minmax=True)
    A['NORMAL'] = add_acc(js, bn, cat['N'].astype(np.float32), 'VEC3')
    A['TEXCOORD_0'] = add_acc(js, bn, cat['UV'].astype(np.float32), 'VEC2')
    A['JOINTS_0'] = add_acc(js, bn, cat['J'].astype(np.uint8), 'VEC4', comp=5121)
    A['WEIGHTS_0'] = add_acc(js, bn, cat['W'].astype(np.float32), 'VEC4')
    A['_JOINTS_EMOTE'] = add_acc(js, bn, cat['JE'].astype(np.uint8), 'VEC4', comp=5121)
    A['_WEIGHTS_EMOTE'] = add_acc(js, bn, cat['WE'].astype(np.float32), 'VEC4')
    pr['indices'] = add_acc(js, bn, Fi.astype(np.uint16), 'SCALAR', comp=5123)


def add_backing_prim(js, bn, mesh, add):
    """받침막을 «따로 된 프리미티브»로 — 재질은 원래 것을 베끼되 한쪽 면만(doubleSided false).
    바깥에서 볼 때만 그려 틈을 메우고, 안쪽(아래·앞에서 올려다봄)에서는 안 그려 가닥 안쪽이 예전 그대로 보인다.
    면 감김은 바깥(반지름 쪽)이 앞면이 되게 맞춘다."""
    Pp, Fp = add['P'], add['F'].copy()
    n = np.cross(Pp[Fp[:, 1]] - Pp[Fp[:, 0]], Pp[Fp[:, 2]] - Pp[Fp[:, 0]])
    c = Pp[Fp].mean(1); out = c * np.array([1.0, 0.0, 1.0])
    flip = np.sum(n * out, 1) < 0
    Fp[flip] = Fp[flip][:, [0, 2, 1]]
    pr0 = mesh['primitives'][0]
    mat = dict(js['materials'][pr0['material']]); mat['name'] = 'hair_backing'; mat['doubleSided'] = False
    js['materials'].append(mat)
    A = {
        'POSITION': add_acc(js, bn, Pp.astype(np.float32), 'VEC3', minmax=True),
        'NORMAL': add_acc(js, bn, add['N'].astype(np.float32), 'VEC3'),
        'TEXCOORD_0': add_acc(js, bn, add['UV'].astype(np.float32), 'VEC2'),
        'JOINTS_0': add_acc(js, bn, add['J'].astype(np.uint8), 'VEC4', comp=5121),
        'WEIGHTS_0': add_acc(js, bn, add['W'].astype(np.float32), 'VEC4'),
        '_JOINTS_EMOTE': add_acc(js, bn, add['JE'].astype(np.uint8), 'VEC4', comp=5121),
        '_WEIGHTS_EMOTE': add_acc(js, bn, add['WE'].astype(np.float32), 'VEC4'),
    }
    mesh['primitives'].append({'attributes': A, 'indices': add_acc(js, bn, Fp.ravel().astype(np.uint16), 'SCALAR', comp=5123),
                               'material': len(js['materials']) - 1, 'mode': pr0.get('mode', 4)})
    print('■ 받침막 프리미티브 · 감김 뒤집은 면 %d/%d' % (flip.sum(), len(Fp)))


def seam_fix(P, F, hair_f, headw, sel, g, ylim):
    """12-16 넷째 판 (총괄 «잠든 사진 왼쪽 머리끝 옆 새까만 마름모 · 다른 상태에도 있나»).
    재 보니 가닥 무게가 «머리 면»의 정점에만 갔다 ⇒ 같은 정점을 쓰는 머리 밖 면 134개가 꼭짓점 일부만 가닥을 따라가
    누우면(sleep) 8~78배로 늘어났다(원본 hero2 는 머리 통째로 Head 라 안 늘어남). 둘이다.
      ① 머리 속 살색 조각 — 몸과 이어지지 않은 작은 덩이(옆 뒤 좌우 면 31 · 26 · 앞 가닥 속 22 …). 잠옷 그림은 그 자리가
         새까맣다(= 마름모) ⇒ 조각 정점도 같은 식의 가닥 무게로 — 둘레 가닥과 같이 움직여 안 늘어난다.
      ② 몸(얼굴 · 목) 큰 덩이 경계 — 경계 정점은 원래 무게 그대로 · 머리 쪽으로 SEAM_TAPER 동안 가닥 무게 몫을 0 → 1.
    돌려주는 것: 새 sel · 정점마다 가닥 무게 몫 t(0..1) · 보고 dict."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components, dijkstra
    ng = int(g.max()) + 1
    non = np.where(~hair_f)[0]
    n = len(non)
    fg = g[F[non]]
    adj = coo_matrix((np.ones(3 * n), (np.repeat(np.arange(n), 3), n + fg.ravel())), shape=(n + ng, n + ng))
    nc, lab = connected_components(adj, directed=False)
    flab = lab[:n]
    sz = np.bincount(flab, minlength=nc)
    selg = np.zeros(ng, bool); selg[g[sel]] = True
    touch = np.zeros(nc, bool); np.logical_or.at(touch, flab, selg[fg].any(1))
    headok = np.ones(nc, bool); np.logical_and.at(headok, flab, (headw[F[non]] >= 0.6).all(1))
    patch_c = (sz <= PATCH_MAX) & touch & headok
    pf = non[patch_c[flab]]
    addg = np.zeros(ng, bool); addg[g[F[pf].ravel()]] = True
    sel2 = (sel | addg[g]) & ylim
    body = non[~patch_c[flab]]
    pin_g = np.zeros(ng, bool); pin_g[g[F[body]].ravel()] = True
    pinned = sel2 & pin_g[g]
    # 이음 따라 거리 — 같은 자리 정점(무리)을 한 마디로
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
    ga, gb = np.minimum(g[e[:, 0]], g[e[:, 1]]), np.maximum(g[e[:, 0]], g[e[:, 1]])
    keep = ga != gb
    key, first = np.unique(ga[keep] * ng + gb[keep], return_index=True)
    ea, eb = ga[keep][first], gb[keep][first]
    w = np.linalg.norm(P[e[keep][first, 0]] - P[e[keep][first, 1]], axis=1)
    Gm = coo_matrix((np.r_[w, w], (np.r_[ea, eb], np.r_[eb, ea])), shape=(ng, ng)).tocsr()
    src = np.unique(g[pinned])
    d = np.full(ng, np.inf)
    if len(src):
        d = dijkstra(Gm, directed=False, indices=src, limit=SEAM_TAPER * 1.5, min_only=True)
    dv = d[g]
    t = np.where(np.isfinite(dv), smooth(0.0, SEAM_TAPER, np.where(np.isfinite(dv), dv, SEAM_TAPER)), 1.0)
    rep = {'patchComps': int(patch_c.sum()), 'patchFaces': int(len(pf)), 'addVerts': int((sel2 & ~sel).sum()),
           'pinnedVerts': int(pinned.sum()), 'taperVerts': int((sel2 & (t > 0) & (t < 1)).sum()), 'taper': SEAM_TAPER}
    print('■ 이음 고침 — 머리 속 조각 %d(면 %d · 정점 %d 더함) · 몸 경계로 묶은 정점 %d · %.0fcm 동안 섞는 정점 %d' % (
        rep['patchComps'], rep['patchFaces'], rep['addVerts'], rep['pinnedVerts'], SEAM_TAPER * 100, rep['taperVerts']))
    return sel2, t, rep


SNAP_DEG, SNAP_PAD = 25.0, 0.30   # 머리뼈 굽기 키가 한 칸에 이 각 넘게 뒤집히면(특이점) 앞뒤 SNAP_PAD 초를 slerp 로 편다


def qslerp(a, b, t):
    d = float(np.dot(a, b))
    if d < 0:
        b = -b; d = -d
    if d > 0.9995:
        q = a + t * (b - a)
        return q / np.linalg.norm(q)
    th = np.arccos(d)
    return (np.sin((1 - t) * th) * a + np.sin(t * th) * b) / np.sin(th)


def despike(T, qs):
    """12-16 넷째 판 — 관문 ② 를 클립 열넷으로 넓혀 재니 inspect 1.27~1.33초 뒤 가닥 B 가 머리 기준 한 칸에 12cm 튄다(r8 부터).
    고개를 깊이 숙이면 머리 «아래» 축 d 와 중력 목표가 177° 까지 벌어져 «가장 짧은 회전»의 축이 한 칸 사이에 반대로 뒤집힌다
    (MAX_SWING 150° 에 걸린 가닥이 반대편으로 휙 넘어감). ⇒ 한 칸에 SNAP_DEG 넘게 도는 키를 찾아 앞뒤 SNAP_PAD 초 창 안을
    창 끝 두 키 사이 slerp(smoothstep 시간)로 바꾼다 — 가닥이 쉬는 자세(머리 밖) 쪽을 지나 넘어간다 · 창 끝 키 · 클립 끝 그대로.
    qs = 같은 가닥의 (1마디, 2마디) 키 배열 — 제자리에서 고친다. 돌려주는 것: [(창 시작, 끝, 한 칸 최대 각)]."""
    n = len(T)
    ang = np.zeros(n)
    for q in qs:
        dots = np.clip(np.abs(np.sum(q[1:] * q[:-1], 1)), 0, 1)
        ang[1:] = np.maximum(ang[1:], np.degrees(2 * np.arccos(dots)))
    ks = np.where(ang > SNAP_DEG)[0]
    if not len(ks):
        return []
    win = []
    for k in ks:
        s = max(0, int(np.searchsorted(T, T[k - 1] - SNAP_PAD - 1e-6)))
        e = min(n - 1, int(np.searchsorted(T, T[k] + SNAP_PAD - 1e-6)))
        if win and s <= win[-1][1]:
            win[-1][1] = max(win[-1][1], e)
        else:
            win.append([s, e])
    out = []
    for s, e in win:
        mx = float(ang[s + 1:e + 1].max())
        for q in qs:
            a, b = q[s].copy(), q[e].copy()
            for k in range(s + 1, e):
                q[k] = qslerp(a, b, float(smooth(T[s], T[e], T[k])))
        out.append((float(T[s]), float(T[e]), mx))
    for q in qs:
        for k in range(1, len(q)):
            if np.dot(q[k], q[k - 1]) < 0:
                q[k] = -q[k]
    return out


def blend_w(Ja, Wa, Jb, Wb, t):
    """두 무게를 (1-t):t 로 섞어 큰 넷만 남기고 합 1."""
    inf = {}
    for k in range(4):
        if Wa[k] > 0:
            inf[int(Ja[k])] = inf.get(int(Ja[k]), 0.0) + (1 - t) * Wa[k]
        if Wb[k] > 0:
            inf[int(Jb[k])] = inf.get(int(Jb[k]), 0.0) + t * Wb[k]
    top = sorted(((v, j) for j, v in inf.items() if v > 1e-6), reverse=True)[:4]
    s = sum(v for v, _ in top)
    J = np.zeros(4, np.int64); W = np.zeros(4)
    for k, (v, j) in enumerate(top):
        J[k] = j; W[k] = v / s
    return J, W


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
    global GRAV, MAX_SWING, HEAD_LIM, BACK_LIM, SIT_LEAN, SIT_NECK
    GRAV = float(o.get('grav', GRAV)); MAX_SWING = float(o.get('max-swing', MAX_SWING))
    HEAD_LIM = float(o.get('head-lim', HEAD_LIM)); BACK_LIM = float(o.get('back-lim', BACK_LIM))
    SIT_LEAN = float(o.get('sit-lean', SIT_LEAN)); SIT_NECK = float(o.get('sit-neck', SIT_NECK))
    js, bn = read_glb(src)
    rig = Rig(js, bn)
    lean_clip(js, bn, rig, 'sit', SIT_LEAN, SIT_NECK)
    if 'no-ease' not in o:
        ea = [float(x) for x in o.get('ease-idle', ','.join(str(x) for x in EASE_IDLE)).split(',')]
        ease_snap(js, bn, rig, 'idle', ('neck', 'Head'), *ea)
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
    headw = np.zeros(len(P))
    for k in range(4):
        headw += np.where(J0[:, k] == iH, W0[:, k], 0)
    hlike = [k for k, n in enumerate(jn) if n in ('Head', 'head_end', 'headfront')]
    headlike = sum(np.where(np.isin(J0[:, k], hlike), W0[:, k], 0) for k in range(4))
    fam, island = hair_faces(P, UV, F, tex, headlike)
    hair_f = fam | island
    straight = 'no-straighten' not in o
    if straight:          # 앞 옆머리 뿔 꼴 펴기(바인드 자리) — 뼈 길 · UV 길 둘 다
        hvi = np.zeros(len(P), bool); hvi[F[island].ravel()] = True
        P = straighten_locks(P, hvi)
    hv = np.zeros(len(P), bool); hv[F[hair_f].ravel()] = True
    sel = hv & (headw >= 0.6) & (P[:, 1] < Y_PIV + BLEND_TOP + 0.02)
    g = weld_groups(P)
    grp_on = np.zeros(g.max() + 1, bool); grp_on[g[sel]] = True
    ylim = P[:, 1] < Y_PIV + BLEND_TOP + 0.02
    sel = grp_on[g] & ylim
    print('■ 머리 면 %d(식구 %d · 섬 %d) · 늘어진 머리 정점 %d' % (hair_f.sum(), fam.sum(), island.sum(), sel.sum()))
    sel_ring = sel                      # 가닥 뿌리 · 마디 자리는 옛 고르기로 잰다(뼈 자리 r7 그대로)
    seam_rep = None
    if 'no-seam' in o:
        tw = np.ones(len(P))
    else:
        sel, tw, seam_rep = seam_fix(P, F, hair_f, headw, sel, g, ylim)
    if 'uv-only' in o:
        # 첫 덩이(총괄 12-16 «줄무늬 먼저») — 뼈·무게·클립은 그대로. UV · 받침막 · 앞 가닥 펴기(바인드 자리)
        if straight:
            A['POSITION'] = add_acc(js, bn, P.astype(np.float32), 'VEC3', minmax=True)
        UVn, uv0 = uv_fix(tex, UV, F, P, island)
        if report:
            print('(--report: 쓰지 않음)')
            return
        ex = js['scenes'][js.get('scene', 0)].setdefault('extras', {})
        ex['hairFlat'] = {'flatHairUV': [float(uv0[0]), float(uv0[1])], 'src': os.path.basename(src), 'islandFr': ISLAND_FR}
        if 'no-backing' in o:
            A['TEXCOORD_0'] = add_acc(js, bn, UVn.astype(np.float32), 'VEC2')
        else:
            A['TEXCOORD_0'] = add_acc(js, bn, UVn.astype(np.float32), 'VEC2')
            add = add_backing(P, F, island, J0, W0, JE, WE, uv0)
            add_backing_prim(js, bn, js['meshes'][0], add)
            ex['hairFlat']['backing'] = {'verts': int(len(add['P'])), 'faces': int(len(add['F'])), 'phi': BACK_PHI, 'top': BACK_TOP}
        finish(js, bn, dst, 0)
        return

    # ── 가닥 뿌리 · 마디 자리(바인드 · 파일 m) ──
    Q = P[sel_ring]; ang = np.degrees(np.arctan2(Q[:, 0], Q[:, 2]))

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
        full = sel & (tw >= 1.0)
        Jx[full] = NJ[full]; Wx[full] = NW[full]
        for i in np.where(sel & (tw < 1.0))[0]:      # 몸 경계 둘레 — 원래 무게와 섞음(경계 정점 tw 0 = 원래 그대로)
            Jx[i], Wx[i] = blend_w(Jx[i], Wx[i], NJ[i], NW[i], tw[i])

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
    spikes = []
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
        qa = {}
        for key, ql in Qs.items():
            q = np.array(ql)
            for k in range(1, len(q)):
                if np.dot(q[k], q[k - 1]) < 0:
                    q[k] = -q[k]
            qa[key] = q
        if 'no-despike' not in o:
            for nm_c, *_ in chains:
                fixed = despike(T, (qa[(nm_c, 1)], qa[(nm_c, 2)]))
                if fixed:
                    spikes.append((an['name'], nm_c, fixed))
        for key, q in qa.items():
            if not report:
                oi = add_acc(js, bn, q.astype(np.float32), 'VEC4')
                an['samplers'].append({'input': tin, 'output': oi, 'interpolation': 'LINEAR'})
                an['channels'].append({'sampler': len(an['samplers']) - 1, 'target': {'node': bone_of[key][1], 'path': 'rotation'}})
                added += 1
        report_rows.append((an['name'], len(T), worst))
    for cl_, nm_c, fx in spikes:
        print('■ 머리뼈 뒤집힘 펴기 %s %s ' % (cl_, nm_c) + ' · '.join('%.2f~%.2fs(한 칸 %.0f°)' % w for w in fx))
    for nm_, n_, w_ in report_rows:
        print('  클립 %-12s 키 %4d · 가장 크게 돈 각 %5.1f°' % (nm_, n_, w_))

    # ── 4) 줄무늬 — 머리 섬 UV 를 단색 머리 한 점으로 ──
    UVn, uv0 = uv_fix(tex, UV, F, P, island)

    if report:
        print('(--report: 쓰지 않음)')
        return
    # ── 쓰기 ──
    if straight:
        A['POSITION'] = add_acc(js, bn, P.astype(np.float32), 'VEC3', minmax=True)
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
                     'src': os.path.basename(src), 'straight': straight, 'sitLean': SIT_LEAN, 'sitNeck': SIT_NECK}
    if seam_rep:
        ex['hairRig']['seam'] = seam_rep
    if 'no-backing' not in o:   # 받침막 — 무게는 새 무게(머리 뼈 섞임)에서 가장 가까운 머리 정점 것
        add = add_backing(P, F, island, J0n, W0n, JEn, WEn, uv0)
        add_backing_prim(js, bn, js['meshes'][0], add)
        ex['hairRig']['backing'] = {'verts': int(len(add['P'])), 'faces': int(len(add['F']))}
    finish(js, bn, dst, added)


def finish(js, bn, dst, added):
    prune_accessors(js)
    bn2 = compact(js, bn)
    write_glb(dst, js, bn2)
    print('■ 씀 %s (%d 바이트 · 트랙 %d 더함)' % (dst, os.path.getsize(dst), added))


if __name__ == '__main__':
    main()
