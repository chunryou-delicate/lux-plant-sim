"""tools/pack/pack_verify.py — 꾸러미 관문: 모든 파일이 정한 커밋의 블롭과 바이트까지 같은가 ([빛식물] Asset · 2026-12-16 · 총괄)

  python tools/pack/pack_verify.py <꾸러미 폴더> [--rev <커밋>]
    --rev 를 안 주면 PACK_FILES.json 의 rev(없으면 head)로 잰다.
빨강(하나라도 있으면 exit 1):
  · 다름      — 꾸러미 파일 바이트 ≠ 커밋 블롭
      - 줄끝만   : \\r\\n → \\n 으로 맞추면 같다(작업 트리 autocrlf 로 복사한 꼴)
      - 내용     : 줄끝을 맞춰도 다르다(커밋 안 한 고침 등)
  · 커밋에 없음 — 꾸러미에 있는데 그 커밋 나무에 없는 경로
  · 빠짐      — PACK_FILES.json 에 적혔는데 폴더에 없음
  · 목록 밖   — 폴더에 있는데 PACK_FILES.json 에 안 적힘(PACK_FILES.json 자신은 뺀다)
  · 판 번호   — PACK_FILES.json 의 build 와 꾸러미 game.html 의 meta byeot-build 가 다름(build 를 적은 꾸러미만)
결과 글은 _out/friend_pack/verify-<꾸러미 이름>-<때>.json (새 이름으로만). 꾸러미 · 저장소는 바꾸지 않는다.
"""
import argparse, json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gitrev

ROOT = gitrev.ROOT


def walk(pack):
    out = []
    for d, _, fs in os.walk(pack):
        for f in fs:
            rel = os.path.relpath(os.path.join(d, f), pack).replace('\\', '/')
            if rel != 'PACK_FILES.json': out.append(rel)
    return sorted(out)


def verify(pack, rev=None, quiet=False):
    pack = os.path.abspath(pack)
    meta_p = os.path.join(pack, 'PACK_FILES.json')
    meta = json.load(open(meta_p, encoding='utf8')) if os.path.isfile(meta_p) else {}
    rev_in = rev or meta.get('rev') or meta.get('head')
    if not rev_in: raise SystemExit('⛔ 커밋을 모름 — --rev 를 주세요(PACK_FILES.json 에 rev · head 없음)')
    revh = gitrev.resolve(rev_in)
    T = gitrev.tree(revh)
    listed = [f if isinstance(f, str) else f['path'] for f in meta.get('files', [])]
    on_disk = walk(pack)
    disk_set, list_set = set(on_disk), set(listed)
    R = dict(same=[], crlf=[], content=[], not_in_rev=[], missing=sorted(list_set - disk_set),
             unlisted=sorted(disk_set - list_set) if meta else [], build=None)
    t0 = time.time(); nbytes = 0
    with gitrev.Blobs() as B:
        for p in on_disk:
            ent = T.get(p)
            if not ent: R['not_in_rev'].append(p); continue
            with open(os.path.join(pack, p), 'rb') as fh: b = fh.read()
            nbytes += len(b)
            blob = B.get(ent[1])
            if b == blob: R['same'].append(p)
            elif b.replace(b'\r\n', b'\n') == blob.replace(b'\r\n', b'\n'): R['crlf'].append(p)
            else: R['content'].append(p)
        b_rev = gitrev.build_at(revh, T, B)
    gp = os.path.join(pack, 'game.html')
    b_pack = gitrev.build_of_bytes(open(gp, 'rb').read()) if os.path.isfile(gp) else None
    b_meta = meta.get('build')
    R['build'] = dict(meta=b_meta, pack_game_html=b_pack, rev_game_html=b_rev,
                      ok=(b_meta is None) or (b_meta == b_pack == b_rev))
    reds = len(R['crlf']) + len(R['content']) + len(R['not_in_rev']) + len(R['missing']) + len(R['unlisted']) + (0 if R['build']['ok'] else 1)
    doc = dict(tool='tools/pack/pack_verify.py', made=time.strftime('%Y-%m-%d %H:%M:%S'), pack=pack.replace('\\', '/'),
               rev=revh, rev_from=('--rev' if rev else ('PACK_FILES.rev' if meta.get('rev') else 'PACK_FILES.head')),
               files_on_disk=len(on_disk), listed=len(listed), bytes_read=nbytes, seconds=round(time.time() - t0, 1),
               red=reds, counts={k: len(v) for k, v in R.items() if isinstance(v, list)}, **{k: v for k, v in R.items() if k != 'same'})
    os.makedirs(os.path.join(ROOT, '_out', 'friend_pack'), exist_ok=True)
    outp = os.path.join(ROOT, '_out', 'friend_pack', f'verify-{os.path.basename(pack)}-{time.strftime("%Y%m%d-%H%M%S")}.json')
    with open(outp, 'x', encoding='utf8', newline='\n') as fh: json.dump(doc, fh, ensure_ascii=False, indent=1)
    if not quiet:
        c = doc['counts']
        print(f'관문 {"초록" if reds == 0 else "빨강"} · 커밋 {revh[:8]}({doc["rev_from"]}) · 폴더 파일 {len(on_disk)} · 목록 {len(listed)} · {nbytes/1e6:.1f}MB · {doc["seconds"]}초')
        print(f'  같음 {c["same"]} · 다름(줄끝만) {c["crlf"]} · 다름(내용) {c["content"]} · 커밋에 없음 {c["not_in_rev"]} · 빠짐 {c["missing"]} · 목록 밖 {c["unlisted"]}')
        print(f'  판 번호: PACK_FILES {b_meta!r} · 꾸러미 game.html {b_pack!r} · 커밋 game.html {b_rev!r} → {"맞음" if R["build"]["ok"] else "어긋남"}')
        for k, lab in (('content', '다름(내용)'), ('crlf', '다름(줄끝만)'), ('not_in_rev', '커밋에 없음'), ('missing', '빠짐'), ('unlisted', '목록 밖')):
            if R[k]:
                print(f'  {lab} 앞 12:'); [print('   -', p) for p in R[k][:12]]
        print('★ 관문 글:', outp.replace('\\', '/'))
    return reds, doc


def main():
    try: sys.stdout.reconfigure(encoding='utf-8')
    except Exception: pass
    ap = argparse.ArgumentParser()
    ap.add_argument('pack'); ap.add_argument('--rev', default=None)
    a = ap.parse_args()
    reds, _ = verify(a.pack, a.rev)
    sys.exit(1 if reds else 0)


if __name__ == '__main__':
    main()
