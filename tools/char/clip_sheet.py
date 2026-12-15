# -*- coding: utf-8 -*-
"""GLB 하나의 여러 클립·시각을 텍스처로 그려 한 장에 잇는다. 쓰기: clip_sheet.py <glb> <out.png> <w> clip:t ..."""
import io, sys, os
import numpy as np
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, R)
import glb_pose_shot as P
from glb_shot import read_glb, acc_np


def clip(path, name):
    js, b = read_glb(path)
    an = [a for a in js['animations'] if a['name'] == name][0]
    ch, dur = {}, 0.0
    for c in an['channels']:
        s = an['samplers'][c['sampler']]
        if c['target']['path'] == 'scale':
            continue
        t = np.asarray(acc_np(js, b, s['input']), np.float32).ravel()
        v = np.asarray(acc_np(js, b, s['output']), np.float32)
        ch.setdefault(js['nodes'][c['target']['node']].get('name'), {})[c['target']['path']] = (t, v)
        dur = max(dur, float(t[-1]))
    return ch, dur


def draw(V, F, UV, tex, yaw, pitch, w, h, scale, cen):
    a, e = np.radians(yaw), np.radians(pitch)
    Ry = np.array([[np.cos(a), 0, -np.sin(a)], [0, 1, 0], [np.sin(a), 0, np.cos(a)]])
    Rx = np.array([[1, 0, 0], [0, np.cos(e), -np.sin(e)], [0, np.sin(e), np.cos(e)]])
    Q = (V - cen) @ Ry.T @ Rx.T
    X = w / 2 + Q[:, 0] * scale; Y = h / 2 - Q[:, 1] * scale; Z = Q[:, 2]
    zb = np.full((h, w), -1e9, np.float32); img = np.full((h, w, 3), 205, np.float32)
    n = np.cross(Q[F[:, 1]] - Q[F[:, 0]], Q[F[:, 2]] - Q[F[:, 0]])
    ln = np.linalg.norm(n, axis=1); n = n / np.maximum(ln, 1e-12)[:, None]
    L = np.array([0.35, 0.6, 0.72]); L = L / np.linalg.norm(L)
    sh = 0.55 + 0.45 * np.abs(n @ L)
    th, tw = tex.shape[:2]
    for i, (p, q, r) in enumerate(F):
        x0, x1, x2, y0, y1, y2 = X[p], X[q], X[r], Y[p], Y[q], Y[r]
        mx, Mx = int(max(0, np.floor(min(x0, x1, x2)))), int(min(w - 1, np.ceil(max(x0, x1, x2))))
        my, My = int(max(0, np.floor(min(y0, y1, y2)))), int(min(h - 1, np.ceil(max(y0, y1, y2))))
        if mx > Mx or my > My: continue
        d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
        if abs(d) < 1e-9: continue
        gx, gy = np.meshgrid(np.arange(mx, Mx + 1), np.arange(my, My + 1))
        a0 = ((y1 - y2) * (gx - x2) + (x2 - x1) * (gy - y2)) / d
        a1 = ((y2 - y0) * (gx - x2) + (x0 - x2) * (gy - y2)) / d
        a2 = 1 - a0 - a1
        m = (a0 >= -1e-4) & (a1 >= -1e-4) & (a2 >= -1e-4)
        if not m.any(): continue
        z = a0 * Z[p] + a1 * Z[q] + a2 * Z[r]
        sub = zb[my:My + 1, mx:Mx + 1]; m &= z > sub
        if not m.any(): continue
        sub[m] = z[m]
        u = (a0 * UV[p, 0] + a1 * UV[q, 0] + a2 * UV[r, 0])[m]; v = (a0 * UV[p, 1] + a1 * UV[q, 1] + a2 * UV[r, 1])[m]
        tx = np.clip((u % 1) * tw, 0, tw - 1).astype(int); ty = np.clip((v % 1) * th, 0, th - 1).astype(int)
        img[my:My + 1, mx:Mx + 1][m] = tex[ty, tx, :3] * sh[i]
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))


glb, out, w = sys.argv[1], sys.argv[2], int(sys.argv[3])
rows = []
for spec in sys.argv[4:]:
    nm, t = spec.split(':')
    ch, dur = clip(glb, nm)
    V, F, UV, tex = P.pose_part(glb, ch, float(t) * dur)[:4]
    lo, hi = V.min(0), V.max(0); cen = (lo + hi) / 2
    H = int(w * 1.25); sc = min(w / 1.15, H / max(0.9, (hi - lo).max() * 1.05))
    cells = [draw(V, F, UV, tex, y, 22, w, H, sc, cen) for y in (0, 40, 90, 180, 270)]
    row = Image.new('RGB', (w * len(cells), H))
    for k, c in enumerate(cells): row.paste(c, (k * w, 0))
    ImageDraw.Draw(row).text((6, 4), f'{nm} t={float(t)*dur:.2f}s', fill=(200, 0, 0))
    rows.append(row)
o = Image.new('RGB', (rows[0].width, sum(r.height for r in rows)))
y = 0
for r in rows: o.paste(r, (0, y)); y += r.height
o.save(out); print('ok', out, o.size)
