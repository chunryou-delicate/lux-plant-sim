"""tools/pack/pack_copy.py — game_files.py 목록에 든 파일만 새 폴더에 복사한다 ([빛식물] Asset · 2026-12-16 · 총괄 «친구 판»)

  python tools/pack/pack_copy.py <game_files-<때>.json> [<새 폴더>]
    새 폴더 기본: C:/Users/pc/byeot-friend-pack/<목록의 때>  (저장소 밖)
⚠ 새 폴더만 쓴다 — 이미 있으면 멈춘다(덮어쓰기 · 지우기 없음). 다시 돌리면 새 때 이름 폴더가 생긴다.
⚠ 올리기 · 배포 · 새 저장소는 하지 않는다(총괄 12-16 — 박사님 답 기다림). 이 도구는 로컬 복사만.
복사가 끝나면 폴더 맨 위에 PACK_FILES.json(목록 사본 · 파일 수 · 합 · 원본 HEAD)을 둔다.
"""
import json, os, shutil, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))


def main():
    try: sys.stdout.reconfigure(encoding='utf-8')
    except Exception: pass
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(2)
    lst = sys.argv[1]
    L = json.load(open(lst, encoding='utf8'))
    tag = os.path.basename(lst).replace('game_files-', '').replace('.json', '')
    dest = sys.argv[2] if len(sys.argv) > 2 else f'C:/Users/pc/byeot-friend-pack/{tag}'
    dest = os.path.abspath(dest)
    if os.path.abspath(ROOT).lower() in dest.lower():
        print('⛔ 저장소 안에는 만들지 않습니다:', dest); sys.exit(2)
    if os.path.exists(dest):
        print('⛔ 이미 있습니다(새 이름으로):', dest); sys.exit(2)
    os.makedirs(dest)
    n = 0; total = 0
    for f in L['files']:
        src = os.path.join(ROOT, f['path']); dst = os.path.join(dest, f['path'])
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(src, dst); n += 1; total += os.path.getsize(dst)
    meta = dict(made_from=os.path.relpath(lst, ROOT).replace('\\', '/') if lst.lower().startswith(ROOT.lower()) else lst,
                head=L.get('head'), count=n, bytes=total, files=[f['path'] for f in L['files']])
    with open(os.path.join(dest, 'PACK_FILES.json'), 'x', encoding='utf8', newline='\n') as fh:
        json.dump(meta, fh, ensure_ascii=False, indent=1)
    print(f'복사 {n} 파일 · {total/1e6:.1f}MB → {dest}')
    print('★ 꾸러미:', dest)


if __name__ == '__main__':
    main()
