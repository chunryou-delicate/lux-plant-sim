"""tools/leaf/img_slim.py — 사건 그림 · 초상을 가볍게 한 판을 따로 만든다(친구 시험판 · 12-16 · [Asset]). 원본은 안 건드린다.
   쓰기: python tools/leaf/img_slim.py jpg  <OUT 폴더> <png …>   투명 없는 그림 → 같은 이름 .jpg (크기 그대로 · q88 · 4:2:0 · progressive)
         python tools/leaf/img_slim.py webp <OUT 폴더> <png …>   투명 있는 초상 → 같은 이름 .webp (RGBA 는 손실 q90 · 팔레트(P)는 무손실 = 픽셀 그대로)
         python tools/leaf/img_slim.py pal  <OUT 폴더> <png …>   (⚠ 쓰지 말 것) 팔레트 256색(FASTOCTREE) — 12-16 2배 확대로 보니
                                                                 남주 · NPC 볼 홍조가 지워지고 입술 색이 바뀌었다. 초상은 webp 로.
   투명이 실제로 쓰이는 그림을 jpg 로 보내면 멈춘다. 다시 싼 쪽이 더 크면 안 쓴다. 이미 있는 파일은 안 덮는다."""
import sys, os, io
from PIL import Image

def has_alpha(im):
    if im.mode in ('RGBA', 'LA'): return im.getchannel('A').getextrema()[0] < 255
    if im.mode == 'P': return 'transparency' in im.info
    return False

def main():
    kind, out, files = sys.argv[1], sys.argv[2], sys.argv[3:]
    os.makedirs(out, exist_ok=True)
    tot0 = tot1 = 0
    for p in files:
        im = Image.open(p); im.load(); s0 = os.path.getsize(p)
        base = os.path.splitext(os.path.basename(p))[0]
        b = io.BytesIO()
        if kind == 'jpg':
            if has_alpha(im): sys.exit(f'{p}: 투명이 있다 — jpg 로 못 보낸다')
            im.convert('RGB').save(b, 'JPEG', quality=88, optimize=True, progressive=True); dst = os.path.join(out, base + '.jpg')
        elif kind == 'webp':
            if im.mode == 'P': im.convert('RGBA').save(b, 'WEBP', lossless=True, method=6)
            else: im.convert('RGBA').save(b, 'WEBP', quality=90, method=6)
            dst = os.path.join(out, base + '.webp')
        elif kind == 'pal':
            q = im.convert('RGBA').quantize(colors=256, method=Image.Quantize.FASTOCTREE)
            q.save(b, 'PNG', optimize=True); dst = os.path.join(out, base + '.png')
        else: sys.exit('kind 는 jpg | pal')
        data = b.getvalue()
        if len(data) >= s0: print(f'{base}: 더 커져 안 씀 ({s0//1024}K -> {len(data)//1024}K)'); continue
        with open(dst, 'xb') as f: f.write(data)
        tot0 += s0; tot1 += len(data)
        print(f'{os.path.basename(p)} {im.size[0]}x{im.size[1]} {s0//1024}K -> {os.path.basename(dst)} {len(data)//1024}K')
    print(f'합 {tot0//1024}K -> {tot1//1024}K')

if __name__ == '__main__':
    main()
