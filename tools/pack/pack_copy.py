"""tools/pack/pack_copy.py — game_files.py --rev 목록에 든 파일만, 그 커밋의 블롭에서 새 폴더로 꺼낸다 ([빛식물] Asset · 2026-12-16 · 총괄 «친구 판»)

  python tools/pack/pack_copy.py <game_files-<때>-<해시8>.json> [<새 폴더>] [--rev <커밋>]
    목록은 game_files.py --rev 로 뽑은 것만 받는다(작업 트리 목록은 멈춤).
    --rev 를 주면 목록의 커밋과 같은지 본다(다르면 멈춤).
    새 폴더 기본: C:/Users/pc/byeot-friend-pack/<판 번호>_<해시8>_<목록의 때>  (저장소 밖)
읽는 곳: git cat-file --batch 블롭 날것 — 작업 트리 · 줄끝 바꿈(autocrlf) · git archive 를 거치지 않는다. 새 worktree 없음.
끝나면: 폴더 맨 위에 PACK_FILES.json(커밋 해시 · 판 번호 · 파일마다 블롭 id) → 관문 pack_verify.py 를 바로 돌린다.
    관문이 빨강이면 exit 1(꾸러미는 그대로 남긴다 — 지우지 않음).
⚠ 새 폴더만 쓴다 — 이미 있으면 멈춘다(덮어쓰기 · 지우기 없음).
⚠ 올리기 · 배포 · 새 저장소는 하지 않는다(총괄 12-16 — 박사님 답 기다림). 이 도구는 로컬 복사만.
"""
import argparse, glob, json, os, re, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gitrev, pack_verify

ROOT = gitrev.ROOT
PACK_HOME = 'C:/Users/pc/byeot-friend-pack'


def main():
    try: sys.stdout.reconfigure(encoding='utf-8')
    except Exception: pass
    ap = argparse.ArgumentParser()
    ap.add_argument('list'); ap.add_argument('dest', nargs='?', default=None)
    ap.add_argument('--rev', default=None)
    a = ap.parse_args()
    L = json.load(open(a.list, encoding='utf8'))
    if not L.get('rev'):
        print('⛔ 이 목록은 작업 트리에서 뽑았습니다(rev 없음) — 친구 꾸러미는 커밋에서만 만듭니다.')
        print('   python tools/pack/game_files.py --rev <커밋> 으로 다시 뽑으세요.'); sys.exit(2)
    revh = L['rev']
    if a.rev:
        try: want = gitrev.resolve(a.rev)
        except ValueError as e: print('⛔', e); sys.exit(2)
        if want != revh:
            print(f'⛔ --rev {want[:8]} 와 목록의 커밋 {revh[:8]} 이 다릅니다 — 같은 커밋으로 목록부터 다시.'); sys.exit(2)
    T = gitrev.tree(revh)
    bad = [f['path'] for f in L['files'] if f['path'] not in T or (f.get('oid') and f['oid'] != T[f['path']][1])]
    if bad:
        print(f'⛔ 목록 파일 {len(bad)}개가 커밋 {revh[:8]} 나무와 안 맞습니다(앞 10):'); [print('  -', p) for p in bad[:10]]; sys.exit(2)
    with gitrev.Blobs() as B: build = gitrev.build_at(revh, T, B)
    m = re.search(r'(\d{8}-\d{6})', os.path.basename(a.list))
    stamp = m.group(1) if m else time.strftime('%Y%m%d-%H%M%S')
    dest = a.dest or f'{PACK_HOME}/{gitrev.safe_name(build)}_{revh[:8]}_{stamp}'
    dest = os.path.abspath(dest)
    if os.path.abspath(ROOT).lower() in dest.lower():
        print('⛔ 저장소 안에는 만들지 않습니다:', dest); sys.exit(2)
    if os.path.exists(dest):
        print('⛔ 이미 있습니다(새 이름으로):', dest); sys.exit(2)
    # 같은 판 번호인데 커밋이 다른 꾸러미가 있으면 알린다 — 판 번호(meta byeot-build)는 손으로 올리는 값이라 커밋마다 안 바뀔 수 있다
    same_build = []
    for pf in glob.glob(f'{PACK_HOME}/*/PACK_FILES.json'):
        try: o = json.load(open(pf, encoding='utf8'))
        except Exception: continue
        if o.get('build') == build and o.get('rev') and o['rev'] != revh: same_build.append((os.path.basename(os.path.dirname(pf)), o['rev'][:8]))
    os.makedirs(dest)
    n = 0; total = 0; files = []
    with gitrev.Blobs() as B:
        for f in L['files']:
            p = f['path']; oid = T[p][1]
            dst = os.path.join(dest, p)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            data = B.get(oid)
            with open(dst, 'xb') as fh: fh.write(data)
            n += 1; total += len(data); files.append(dict(path=p, oid=oid, bytes=len(data)))
    lst_abs = os.path.abspath(a.list).replace('\\', '/')
    meta = dict(tool='tools/pack/pack_copy.py', made=time.strftime('%Y-%m-%d %H:%M:%S'),
                rev=revh, rev_short=revh[:8], build=build, head=revh[:8],
                made_from=os.path.relpath(lst_abs, ROOT).replace('\\', '/') if lst_abs.lower().startswith(ROOT.lower()) else lst_abs,
                list_made=L.get('made'), count=n, bytes=total, files=files,
                note='파일마다 그 커밋의 블롭 날것(git cat-file) — 작업 트리 · autocrlf 안 거침. 친구 의견의 «이 판: …» 이 build 와 같다.')
    with open(os.path.join(dest, 'PACK_FILES.json'), 'x', encoding='utf8', newline='\n') as fh:
        json.dump(meta, fh, ensure_ascii=False, indent=1)
    print(f'복사 {n} 파일 · {total/1e6:.1f}MB · 커밋 {revh[:8]} · 판 번호 {build!r} → {dest}')
    for name, r8 in same_build:
        print(f'⚠ 같은 판 번호 {build!r} 인데 커밋이 다른 꾸러미: {name}({r8}) — 친구 의견의 판 번호만으로는 못 가른다. game.html meta byeot-build 를 올려 주세요.')
    print('★ 꾸러미:', dest)
    print('== 관문(pack_verify) — 모든 파일을 커밋 블롭과 바이트로 견줌')
    reds, _ = pack_verify.verify(dest, revh)
    sys.exit(1 if reds else 0)


if __name__ == '__main__':
    main()
