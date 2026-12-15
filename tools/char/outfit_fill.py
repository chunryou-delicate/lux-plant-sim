# -*- coding: utf-8 -*-
"""낮 옷 그림 · hero2_hair.glb 안 기본 그림 — 섬 밖 빈칸을 가까운 섬 색으로 채운다(크레딧 0 · 12-16 char · 총괄).

■ 왜
  Meshy 아틀라스의 임자 없는 텍셀(섬 밖 칸 · 섬 테 · hero2_hair 에서 죽은 머리 섬 — 그림의 ~75%)이 머리색 갈색(96,80,80)이다.
  게임 거리에서는 밉맵 ¼~⅛ 단을 읽어 얼굴 · 목 · 팔 섬 가장자리마다 그 갈색이 섞여 검은 점 · 가는 선이 된다(잘 때 «긁힌 얼굴»).
  잠옷(pajama_sleep_tex.py ③)과 같은 채우기를 낮 옷 다섯 장과 기본 그림(GLB 안 · 'summer')에도 한다.
■ 어떻게(잠옷 도구의 함수 그대로 — hair_faces · texel_owner · fill_empty)
  임자 = 텍셀 한가운데를 품은 면(머리 섬 면 빼고) + 한가운데를 못 품는 작은 면의 둘레 1텍셀.
  임자 없는 텍셀만 가장 가까운 임자 텍셀 색으로 바꾼다 · 단색 머리 점 둘레(KEEP_R)는 그대로.
■ 관문 — JPEG 로 굽기 전 «임자 텍셀 바뀜 0» · 머리 점 둘레 바뀜 0. 굽은 뒤 임자 텍셀 차(JPEG 한 번 더 굽기)는 숫자로 알린다.
■ ⚠ 채운 그림은 hero2_hair.glb 짝이다 — 옛 머리(hero2.glb · ?hair=0)는 머리 섬 텍셀을 그대로 읽으니 옛 그림(outfit/*.jpg)을 쓴다.
  원본은 그대로 둔다: 낮 옷은 outfit/h2hair/<이름>.jpg 로 따로 쓰고(v2_hero OUTFIT_FILES 가 고른다 · ?ofill=0 이면 옛 그림),
  GLB 는 hair_rig.py 가 낸 hero2_hair.glb 를 받아 그림 한 장만 바꾼 새 파일을 쓴다(정점 · 애니 · 재질 그대로 — 아래에서 확인).
쓰기
  python tools/char/outfit_fill.py [--names=spring,autumn,winter,rain,apron] [--out-dir=<폴더>] [--q=90] [--sub=2]
                                   [--glb-in=<hero2_hair.glb> --glb-out=<새.glb>] [--hair-glb=<머리 판정에 쓸 glb>]
  — 나갈 파일이 이미 있으면 덮지 않는다. 원본 옷 그림이 q90 · 4:2:0 이라 기본값도 같게 둔다.
"""
import io
import os
import sys

import numpy as np
from PIL import Image

R = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, R)
try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass
from strip_stray_parts import read_glb, write_glb, acc_array  # noqa: E402
from pajama_sleep_tex import GLB, HAIR_GLB, KEEP_UV, KEEP_R, hair_faces, texel_owner, fill_empty  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(R))
OUTFIT = os.path.join(ROOT, 'assets', 'v2', 'char', 'outfit')
OUT_DIR = os.path.join(OUTFIT, 'h2hair')
NAMES = 'spring,autumn,winter,rain,apron'


def fill_one(img, own, label):
    """img(float H×W×3) → 채운 그림 · 관문(굽기 전)."""
    out = img.copy()
    fill, kept = fill_empty(out, own)
    moved_own = (own >= 0) & (np.abs(out - img).max(2) > 0)
    moved_keep = kept & (np.abs(out - img).max(2) > 0)
    print('  %s — 채움 %d(%.1f%%) · 관문: 임자 텍셀 바뀜 %d · 머리 점 둘레 바뀜 %d' % (
        label, fill.sum(), fill.mean() * 100, moved_own.sum(), moved_keep.sum()))
    if moved_own.any() or moved_keep.any():
        raise SystemExit('⛔ 관문 — 임자 텍셀이나 머리 점 둘레가 바뀌었다: ' + label)
    return out


def jpeg_bytes(a, q, sub):
    buf = io.BytesIO()
    Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)).save(buf, 'JPEG', quality=q, subsampling=sub)
    return buf.getvalue()


def drift(src8, data, own):
    """굽은 뒤 임자 텍셀이 원본에서 얼마나 움직였나(JPEG 한 번 더) — 평균 · 99% · 최대."""
    b = np.asarray(Image.open(io.BytesIO(data)).convert('RGB'), np.float64)
    d = np.abs(b - src8).max(2)[own >= 0]
    return d.mean(), np.percentile(d, 99), d.max()


def replace_view(js, bn, vi, data):
    """bufferView vi 의 바이트를 data 로 바꾸고 뒤 바이트를 당겨 다시 잇는다(4바이트 맞춤)."""
    if len(js['buffers']) != 1 or any(v.get('buffer', 0) != 0 for v in js['bufferViews']):
        raise SystemExit('⛔ 버퍼가 하나가 아니다')
    views = js['bufferViews']
    order = sorted(range(len(views)), key=lambda i: views[i].get('byteOffset', 0))
    end = 0
    for i in order:
        if views[i].get('byteOffset', 0) < end:
            raise SystemExit('⛔ bufferView 가 겹친다')
        end = views[i].get('byteOffset', 0) + views[i]['byteLength']
    nb = bytearray()
    for i in order:
        v = views[i]
        o = v.get('byteOffset', 0)
        chunk = data if i == vi else bytes(bn[o:o + v['byteLength']])
        while len(nb) % 4:
            nb.append(0)
        v['byteOffset'] = len(nb)
        v['byteLength'] = len(chunk)
        nb.extend(chunk)
    js['buffers'][0]['byteLength'] = len(nb)
    return nb


def main():
    o = dict(x[2:].split('=', 1) for x in sys.argv[1:] if x.startswith('--') and '=' in x)
    q, sub = int(o.get('q', 90)), int(o.get('sub', 2))
    js, bn = read_glb(GLB)
    pr = js['meshes'][0]['primitives'][0]
    UV = acc_array(js, bn, pr['attributes']['TEXCOORD_0']).astype(np.float64)
    F = acc_array(js, bn, pr['indices']).reshape(-1, 3).astype(np.int64)
    hairf = hair_faces(o.get('hair-glb', HAIR_GLB), F)
    owns = {}

    def own_for(W, H):
        if (W, H) not in owns:
            owns[(W, H)], ns = texel_owner(UV, F, hairf, W, H)
            print('■ %dx%d 임자 텍셀 %.1f%% · 머리 점 면 %d · 작은 면 %d' % (W, H, (owns[(W, H)] >= 0).mean() * 100, hairf.sum(), ns))
        return owns[(W, H)]

    names = [n for n in o.get('names', NAMES).split(',') if n]
    out_dir = o.get('out-dir', OUT_DIR)
    if names:
        os.makedirs(out_dir, exist_ok=True)
    for n in names:
        src = os.path.join(OUTFIT, n + '.jpg')
        dst = os.path.join(out_dir, n + '.jpg')
        if os.path.exists(dst):
            raise SystemExit('⛔ 이미 있다(덮지 않는다): ' + dst)
        img = np.asarray(Image.open(src).convert('RGB'), np.float64)
        H, W = img.shape[:2]
        own = own_for(W, H)
        out = fill_one(img, own, n)
        data = jpeg_bytes(out, q, sub)
        with open(dst, 'xb') as f:
            f.write(data)
        m, p99, mx = drift(img, data, own)
        a, b = os.path.getsize(src), len(data)
        print('  %s → %s · %d → %d 바이트(%+.1f%%) · 굽은 뒤 임자 텍셀 차 평균 %.2f · 99%% %.0f · 최대 %.0f' % (
            n, os.path.relpath(dst, ROOT), a, b, (b / a - 1) * 100, m, p99, mx))

    gi, go = o.get('glb-in'), o.get('glb-out')
    if gi or go:
        if not (gi and go):
            raise SystemExit('⛔ --glb-in 과 --glb-out 을 같이 준다')
        if os.path.exists(go):
            raise SystemExit('⛔ 이미 있다(덮지 않는다): ' + go)
        gj, gb = read_glb(gi)
        if len(gj.get('images', [])) != 1:
            raise SystemExit('⛔ 그림이 한 장이 아니다')
        im = gj['images'][0]
        if im.get('mimeType') != 'image/jpeg':
            raise SystemExit('⛔ JPEG 가 아니다: %s' % im.get('mimeType'))
        vi = im['bufferView']
        v = gj['bufferViews'][vi]
        o0 = v.get('byteOffset', 0)
        raw = bytes(gb[o0:o0 + v['byteLength']])
        img = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB'), np.float64)
        H, W = img.shape[:2]
        own = own_for(W, H)
        out = fill_one(img, own, 'GLB 기본 그림')
        data = jpeg_bytes(out, q, sub)
        before = {k: [acc_array(gj, gb, i).copy() for i in range(len(gj['accessors']))] for k in ('a',)}['a']
        import json
        keep_js = json.dumps({k: gj[k] for k in gj if k not in ('bufferViews', 'buffers')}, sort_keys=True)
        nb = replace_view(gj, gb, vi, data)
        write_glb(go, gj, nb)
        # 확인 — 다시 읽어 accessor 값 · bufferViews 밖 JSON 이 그대로인가
        cj, cb = read_glb(go)
        same = all(np.array_equal(before[i], acc_array(cj, cb, i)) for i in range(len(cj['accessors'])))
        js_same = json.dumps({k: cj[k] for k in cj if k not in ('bufferViews', 'buffers')}, sort_keys=True) == keep_js
        cv = cj['bufferViews'][cj['images'][0]['bufferView']]
        img_same = bytes(cb[cv['byteOffset']:cv['byteOffset'] + cv['byteLength']]) == data
        m, p99, mx = drift(img, data, own)
        print('  GLB %s → %s · 그림 %d → %d 바이트(%+.1f%%) · 파일 %d → %d · 굽은 뒤 임자 텍셀 차 평균 %.2f · 99%% %.0f · 최대 %.0f' % (
            os.path.basename(gi), go, len(raw), len(data), (len(data) / len(raw) - 1) * 100, os.path.getsize(gi), os.path.getsize(go), m, p99, mx))
        print('  확인 — accessor %d개 값 같음 %s · JSON(bufferViews 밖) 같음 %s · 새 그림 바이트 맞음 %s' % (
            len(cj['accessors']), same, js_same, img_same))
        if not (same and js_same and img_same):
            raise SystemExit('⛔ GLB 확인 실패')


if __name__ == '__main__':
    main()
