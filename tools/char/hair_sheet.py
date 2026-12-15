# -*- coding: utf-8 -*-
"""probe_hair_shots.mjs 가 찍은 칸을 한 장으로 잇는다(char A1 · 12-16).
쓰기: python tools/char/hair_sheet.py <폴더> <접두> <out.jpg> [상태,상태,...] [--cols=h0,h40,...] [--vs=<접두2>]
  · 한 줄 = 한 상태 · 칸 = h0 h40 h90 h180 h270 body game(게임 칸은 같은 높이로 늘림)
  · --vs=<접두2> 를 주면 상태마다 두 줄(위 접두 · 아래 접두2)로 앞뒤를 나란히 — 같은 칸 크기."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
D, PFX, OUT = args[0], args[1], args[2]
STATES = (args[3] if len(args) > 3 else 'stand,walk,water,sow,cheer,wave,sit,sleep').split(',')
COLS = opt.get('cols', 'h0,h40,h90,h180,h270,body,game').split(',')
VS = opt.get('vs')
CH = int(opt.get('h', '300'))
try:
    FONT = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 15)
except Exception:
    FONT = ImageFont.load_default()


def cell(pfx, st, c):
    p = os.path.join(D, f'{pfx}_{st}_{c}.png')
    if not os.path.exists(p):
        im = Image.new('RGB', (CH, CH), (60, 60, 60))
        ImageDraw.Draw(im).text((8, 8), 'no shot', fill=(255, 80, 80), font=FONT)
        return im
    im = Image.open(p).convert('RGB')
    w = round(im.width * CH / im.height)
    return im.resize((w, CH), Image.LANCZOS)


rows = []
for st in STATES:
    for pfx in ([PFX, VS] if VS else [PFX]):
        cells = [cell(pfx, st, c) for c in COLS]
        W = sum(c.width for c in cells) + 4 * (len(cells) - 1)
        row = Image.new('RGB', (W, CH), (30, 30, 30))
        x = 0
        for c in cells:
            row.paste(c, (x, 0)); x += c.width + 4
        ImageDraw.Draw(row).text((6, 4), f'{st} · {pfx}', fill=(220, 30, 30), font=FONT)
        rows.append(row)
W = max(r.width for r in rows)
o = Image.new('RGB', (W, sum(r.height for r in rows) + 4 * (len(rows) - 1)), (30, 30, 30))
y = 0
for r in rows:
    o.paste(r, (0, y)); y += r.height + 4
o.save(OUT, quality=88)
print('ok', OUT, o.size)
