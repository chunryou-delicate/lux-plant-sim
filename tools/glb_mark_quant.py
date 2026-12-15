"""tools/glb_mark_quant.py — 정수화한 꼭짓점 속성이 있는 GLB 에 KHR_mesh_quantization 표시를 단다 ([house] · 2026-12-16 · A3)

    python -I tools/glb_mark_quant.py <a.glb> [<b.glb> …]      (제자리 · 정수 속성이 없으면 안 건드린다)

왜: gltf-transform quantize 를 --pattern "NORMAL" · "TEXCOORD_*" 로 돌려 위치를 안 건드리면
    extensionsUsed/Required 에 KHR_mesh_quantization 을 안 넣는다(4.5.0 에서 봄). three r128 은 표시 없이도 읽지만
    규격으로는 표시가 있어야 한다(없으면 gltf validator 오류). JSON 칸만 고치고 BIN 은 바이트 그대로 옮긴다.

A3 첫 방 소품 줄이기 차례(docs/handoff/house-a3-props-slim-20261216.md):
    gltf-transform weld → simplify --ratio 0 --error 0.002 → quantize NORMAL 8비트 → quantize TEXCOORD_* 14비트 → 이 도구
"""
import json, struct, sys


def mark(p):
    b = open(p, 'rb').read()
    magic, _, _ = struct.unpack_from('<III', b, 0)
    assert magic == 0x46546C67, f'GLB 가 아니다: {p}'
    ln, ty = struct.unpack_from('<II', b, 12)
    assert ty == 0x4E4F534A, f'첫 덩이가 JSON 이 아니다: {p}'
    js = json.loads(b[20:20 + ln].decode('utf-8'))
    rest = b[20 + ln:]
    q = any(js['accessors'][i]['componentType'] != 5126
            for m in js.get('meshes', []) for pr in m['primitives'] for i in pr['attributes'].values())
    if not q:
        print(f'  정수 속성 없음 — 그대로: {p}')
        return
    for k in ('extensionsUsed', 'extensionsRequired'):
        lst = js.setdefault(k, [])
        if 'KHR_mesh_quantization' not in lst:
            lst.append('KHR_mesh_quantization')
    j = json.dumps(js, separators=(',', ':'), ensure_ascii=False).encode('utf-8')
    j += b' ' * ((4 - len(j) % 4) % 4)
    with open(p, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(j) + len(rest)))
        f.write(struct.pack('<II', len(j), 0x4E4F534A)); f.write(j); f.write(rest)
    print(f'  KHR_mesh_quantization 표시: {p}')


if __name__ == '__main__':
    for p in sys.argv[1:]:
        mark(p)
