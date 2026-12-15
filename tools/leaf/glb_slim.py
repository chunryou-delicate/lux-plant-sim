"""tools/leaf/glb_slim.py — GLB 의 텍스처만 가볍게 한다(친구 시험판 · 12-16 · [Asset]).
   메시·노드·피벗·뼈대·재질 값은 한 바이트도 안 건드린다. 바뀌는 것은 images 의 mimeType 과
   bufferView 자리·길이, buffers[0].byteLength, asset.extras.byeot_slim 한 칸뿐이다.
   쓰기: python tools/leaf/glb_slim.py <in.glb> <out.glb> [--size 1024] [--q 90]
     · 그림마다 긴 변이 --size 보다 크면 LANCZOS 로 줄이고 JPEG(4:4:4 · optimize)로 다시 싼다.
     · 알파가 실제로 쓰이는 그림(RGBA 이고 255 아닌 값이 있음)은 PNG 로 둔다(줄이기만).
     · 다시 싼 쪽이 더 크면 원래 바이트를 그대로 둔다.
   끝에 «메시 바이트가 같다»를 스스로 확인한다(이미지가 아닌 bufferView 전부 바이트 비교)."""
import sys, io, json, struct, argparse
from PIL import Image

def read_glb(p):
    b = open(p, 'rb').read()
    magic, ver, ln = struct.unpack_from('<III', b, 0)
    assert magic == 0x46546C67 and ver == 2, p
    off, js, bn = 12, None, None
    while off < ln:
        cl, ct = struct.unpack_from('<II', b, off); off += 8
        c = b[off:off + cl]; off += cl
        if ct == 0x4E4F534A: js = json.loads(c.decode('utf8'))
        elif ct == 0x004E4942: bn = c
    return js, bn

def view_bytes(js, bn, i):
    bv = js['bufferViews'][i]; o = bv.get('byteOffset', 0)
    return bn[o:o + bv['byteLength']]

def write_glb(p, js, views):
    """views: bufferView 순서대로 바이트. 4바이트 줄 맞춤으로 다시 깐다."""
    out = bytearray()
    for i, v in enumerate(views):
        while len(out) % 4: out.append(0)
        js['bufferViews'][i]['byteOffset'] = len(out)
        js['bufferViews'][i]['byteLength'] = len(v)
        out += v
    while len(out) % 4: out.append(0)
    js['buffers'][0]['byteLength'] = len(out)
    j = json.dumps(js, separators=(',', ':'), ensure_ascii=True).encode('utf8')
    while len(j) % 4: j += b' '
    total = 12 + 8 + len(j) + 8 + len(out)
    with open(p, 'xb') as f:                      # 새 파일만 — 있는 파일은 안 덮는다
        f.write(struct.pack('<III', 0x46546C67, 2, total))
        f.write(struct.pack('<II', len(j), 0x4E4F534A)); f.write(j)
        f.write(struct.pack('<II', len(out), 0x004E4942)); f.write(bytes(out))

def slim_image(raw, size, q):
    im = Image.open(io.BytesIO(raw)); im.load()
    alpha = im.mode in ('RGBA', 'LA') and im.getchannel('A').getextrema()[0] < 255
    w, h = im.size; k = min(1.0, size / max(w, h))
    if k < 1: im = im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
    b = io.BytesIO()
    if alpha: im.save(b, 'PNG', optimize=True); mime = 'image/png'
    else: im.convert('RGB').save(b, 'JPEG', quality=q, subsampling=0, optimize=True); mime = 'image/jpeg'
    return b.getvalue(), mime, (w, h), im.size

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('dst')
    ap.add_argument('--size', type=int, default=1024); ap.add_argument('--q', type=int, default=90)
    a = ap.parse_args()
    js, bn = read_glb(a.src)
    js0 = json.loads(json.dumps(js))
    img_views = {im['bufferView']: n for n, im in enumerate(js.get('images', [])) if 'bufferView' in im}
    views, notes = [], []
    for i in range(len(js['bufferViews'])):
        raw = view_bytes(js, bn, i)
        if i in img_views:
            n = img_views[i]; im = js['images'][n]
            new, mime, s0, s1 = slim_image(raw, a.size, a.q)
            if len(new) < len(raw):
                views.append(new); im['mimeType'] = mime
                notes.append(f'img{n} {s0[0]}x{s0[1]} {len(raw)//1024}K -> {s1[0]}x{s1[1]} {mime[6:]} {len(new)//1024}K')
            else:
                views.append(raw); notes.append(f'img{n} kept {len(raw)//1024}K')
        else:
            views.append(raw)
    js.setdefault('asset', {}).setdefault('extras', {})['byeot_slim'] = \
        f'tex<= {a.size} jpeg q{a.q} 4:4:4 (glb_slim.py 2026-12-16 · original in _src2k/)'
    write_glb(a.dst, js, views)
    # 스스로 확인: 이미지가 아닌 bufferView 는 바이트가 같고 · 이미지 밖 JSON 은 같다
    js2, bn2 = read_glb(a.dst)
    for i in range(len(js0['bufferViews'])):
        if i in img_views: continue
        assert view_bytes(js0, bn, i) == view_bytes(js2, bn2, i), f'bufferView {i} 바이트가 달라졌다'
    for k in js0:
        if k in ('bufferViews', 'buffers', 'images', 'asset'): continue
        assert js0[k] == js2[k], f'JSON {k} 가 달라졌다'
    for n, im in enumerate(js0.get('images', [])):
        im2 = dict(js2['images'][n]); im2.pop('mimeType', None); im1 = dict(im); im1.pop('mimeType', None)
        assert im1 == im2, f'images[{n}] 이 달라졌다'
    import os
    print(f'{os.path.basename(a.src)} {os.path.getsize(a.src)} -> {os.path.getsize(a.dst)} | ' + ' · '.join(notes))

if __name__ == '__main__':
    main()
