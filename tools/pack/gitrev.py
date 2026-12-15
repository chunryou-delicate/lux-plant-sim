"""tools/pack/gitrev.py — 정한 커밋에서 파일을 읽는 손 ([빛식물] Asset · 2026-12-16 · 총괄 «꾸러미는 커밋에서»)

왜: 작업 트리에는 남의 미완료 고침이 섞이고, core.autocrlf=true 라 글 파일 줄끝도 커밋과 다를 수 있다.
    친구 꾸러미는 정한 커밋의 블롭 그대로여야 한다.
어떻게: git ls-tree(목록 · 크기 · 블롭 id) + git cat-file --batch(블롭 날것 — 줄끝 바꿈 · 필터 없음).
    ⚠ git archive 는 쓰지 않는다 — 내보낼 때 autocrlf 로 줄끝을 바꾼다. 새 worktree 도 안 만든다.
"""
import os, re, subprocess

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')).replace('\\', '/')


def resolve(rev):
    """커밋 이름(해시 앞자리 · HEAD 등) → 커밋 해시 40자. 없으면 ValueError"""
    r = subprocess.run(['git', '-C', ROOT, 'rev-parse', '--verify', '--quiet', f'{rev}^{{commit}}'],
                       capture_output=True, text=True)
    h = r.stdout.strip()
    if r.returncode != 0 or not re.fullmatch(r'[0-9a-f]{40}', h):
        raise ValueError(f'커밋을 못 찾음: {rev!r}')
    return h


def tree(rev):
    """→ {경로: (mode, 블롭 id, 바이트)} · 블롭만(하위 모듈 빼고)"""
    out = subprocess.run(['git', '-C', ROOT, 'ls-tree', '-r', '-l', '-z', '--full-tree', rev],
                         capture_output=True, check=True).stdout
    T = {}
    for ent in out.split(b'\0'):
        if not ent: continue
        meta, path = ent.split(b'\t', 1)
        mode, typ, oid, size = meta.split()
        if typ != b'blob': continue
        T[path.decode('utf8')] = (mode.decode(), oid.decode(), int(size))
    return T


class Blobs:
    """git cat-file --batch 하나를 띄워 두고 블롭을 날것으로 꺼낸다(줄끝 바꿈 없음)"""
    def __init__(self):
        self.p = subprocess.Popen(['git', '-C', ROOT, 'cat-file', '--batch'],
                                  stdin=subprocess.PIPE, stdout=subprocess.PIPE)

    def get(self, oid):
        self.p.stdin.write(oid.encode() + b'\n'); self.p.stdin.flush()
        hdr = self.p.stdout.readline().split()
        if len(hdr) < 3 or hdr[1] != b'blob':
            raise KeyError(f'블롭 아님: {oid} → {hdr!r}')
        size = int(hdr[2]); data = self.p.stdout.read(size); self.p.stdout.read(1)
        if len(data) != size: raise IOError(f'블롭을 덜 읽음: {oid} {len(data)}/{size}')
        return data

    def close(self):
        try: self.p.stdin.close(); self.p.wait(timeout=10)
        except Exception: pass

    def __enter__(self): return self
    def __exit__(self, *a): self.close()


BUILD_RE = re.compile(rb'<meta\s+name="byeot-build"\s+content="([^"]*)"')


def build_of_bytes(b):
    """game.html 바이트 → 게임 안 판 번호(meta byeot-build) · 없으면 None"""
    m = BUILD_RE.search(b or b'')
    return m.group(1).decode('utf8', 'replace') if m else None


def build_at(rev, T=None, blobs=None):
    T = T if T is not None else tree(rev)
    ent = T.get('game.html')
    if not ent: return None
    if blobs is not None: return build_of_bytes(blobs.get(ent[1]))
    with Blobs() as B: return build_of_bytes(B.get(ent[1]))


def safe_name(s):
    return re.sub(r'[^\w.-]+', '_', s or 'nobuild', flags=re.A).strip('_') or 'nobuild'
