"""tools/pack/game_files.py — 게임이 부를 수 있는 파일 목록을 코드 · data 에서 읽어 낸다 ([빛식물] Asset · 2026-12-16 · 총괄 «친구 판 게임 파일만»)

왜: 저장소 추적 파일이 6.8GB 다. 친구 판에는 게임이 실제로 부르는 파일만 담는다.
    다른 창이 파일 이름을 계속 바꾸므로, 손으로 적은 표 말고 «다시 돌리면 새 목록»이 나와야 한다.

출발점: play/index.html · game.html (총괄 지시). 거기서 닿는 html · js · css · json 을 차례로 읽는다.
읽는 길(파일마다):
  ① html — <script src> · src/href/content/poster 칸 · <style> 와 style="" 의 url() · 안에 든 <script> 는 JS 로
  ② JS — 주석을 빼고 낱말로 나눈 뒤
       · 문자열 낱말: 확장자가 있으면 «이름», '/' 로 끝나면 «바탕 폴더 후보»
       · `+` 로 이어 붙인 식 · 템플릿 `${}`: 모르는 몫은 와일드카드(\\0)
         - 같은 파일의 `const X = '...'` 는 값으로 바꿔 넣는다(SCENE_ART_DIR + name + '.png' 꼴)
         - 뒤가 와일드카드로 끝나면 «바탕 폴더»(이름은 data 와 코드의 다른 문자열이 준다)
         - 앞뒤에 글자가 있으면 «틀»: 그 폴더 안(아래 폴더는 안 봄)에서 맞는 파일 전부
  ③ CSS — url()
  ④ JSON — 코드가 이름을 부른 json 만. 안의 문자열 값 가운데 확장자 있는 것을 «이름»으로
       (⚠ NOSCAN 표의 json 은 통째 목록이라 이름으로 안 읽는다 — 까닭을 표에 적었다)
이름 풀기: (그 파일 폴더 기준) · (저장소 맨 위 기준) · (바탕 폴더마다) — 깃이 추적하는 파일만 목록에 든다.
폴더째: WHOLE_DIRS 의 폴더(도감 칸 · 잎 카드 webp)는 이름 판정 없이 다 담는다.
못 푼 이름 · 맞는 파일이 없는 틀 · 너무 넓어 건너뛴 틀은 «노랑»으로 따로 적는다.
⚠ 이 자는 «부를 수 있는 것»을 넉넉히 잡는다(예: 카드 후보 _a/_b 도 틀에 맞으면 든다). 빠진 것은 game_files_net.mjs(켜서 받은 것)가 빨강으로 잡는다.

쓰기:
  python tools/pack/game_files.py                     → _out/friend_pack/game_files-<때>.json · .md (새 이름으로만 쓴다)
  python tools/pack/game_files.py --rev <커밋>        → 그 커밋의 나무 · 블롭에서 읽는다(작업 트리 안 봄) · game_files-<때>-<해시8>.json
       친구 꾸러미(pack_copy.py)는 --rev 목록만 받는다(총괄 12-16 — 미완료 · 줄끝 섞임 금지)
  python tools/pack/game_files.py --out <폴더>
  python tools/pack/game_files.py --why assets/illust/cards/card_mon_green.webp   (그 파일이 왜 들었나)
"""
import json, os, re, subprocess, sys, time, posixpath, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gitrev

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')).replace('\\', '/')
STARTS = ['play/index.html', 'game.html']
EXTS = ('glb gltf bin png jpg jpeg webp gif svg ico json js mjs html css woff woff2 ttf otf '
        'mp3 ogg wav m4a mp4 webm hdr exr ktx2 basis wasm txt csv webmanifest').split()
CODE_EXTS = ('html', 'js', 'mjs', 'css', 'json')
EXT_RE = re.compile(r'\.(' + '|'.join(EXTS) + r')$', re.I)
# 통째 목록 json — 이름으로 읽으면 저장소 assets 가 다 딸려 온다. 게임이 그 안에서 실제로 쓰는 길은 틀로 따로 잡힌다.
#   why: 까닭 · pick: 게임이 그 json 에서 실제로 읽는 이름만 골라 내는 손(바탕 폴더로 푼다)
def _siru_thumbs(d):
    items = d.get('items') if isinstance(d, dict) else d
    return [it.get('source_2d') for it in (items or []) if isinstance(it, dict) and it.get('kind') == 'siru' and it.get('source_2d')]
NOSCAN = {
    'assets/manifest.json': dict(
        why='저장소 에셋 전부의 표 — 게임은 시루 그림만 쓴다(first_play.js openSiruContractFromManifest → kind siru 의 source_2d · `./assets/crops/thumbs/${…}`)',
        pick=_siru_thumbs),
}
# 폴더째 담는 곳 — 게임이 이름을 «바꿔» 부르는 그림(코드에 파일 이름 낱말이 안 나와 넓은 틀 판정에서 빠질 수 있다).
#   이름과 상관없이 그 폴더(아래 폴더는 안 봄)의 추적 파일 가운데 ext 에 맞는 것을 다 담는다(총괄 12-16).
WHOLE_DIRS = {
    'assets/illust/dogam': dict(ext=('webp',), why='도감 칸 그림 — 열쇠 bean:s 를 bean_s.webp 로 바꿔 부른다(Plan 도감 §7)'),
    'assets/icon': dict(ext=('png', 'webmanifest'), why='앱 아이콘 · 매니페스트 — 매니페스트 안 아이콘은 코드가 아니라 브라우저가 부른다(총괄 12-16)'),
    'assets/illust/cards': dict(ext=('webp',), why='잎 카드 — 무늬 등급 표의 card 이름으로 부른다(game.html cards/${c}.webp) · png 는 후보 · 원본이라 안 담음'),
}
# JSON 안 칸 가운데 이름으로 안 읽는 것: '_' 로 시작(설명 · 메모 관례) · 글 메모 · 원화 출처(게임은 안 받는다 — furn/index.json 의 painted_from 은 4MB 원화)
JSON_SKIP_KEYS = {'note', 'notes', 'why', 'rule', 'todo', 'use', 'painted_from', 'render_kept', 'source', 'origin', 'from', 'src_orig', 'original'}
WILD = '\0'
KEYWORDS_BEFORE_REGEX = set('return typeof instanceof in of new delete void throw case do else yield await'.split())
MULTI_PUNCT = sorted('>>>= ... === !== **= <<= >>= >>> ?.( ?. ?? ??= &&= ||= => == != <= >= && || ++ -- += -= *= /= %= &= |= ^= ** << >>'.split(), key=len, reverse=True)


# ───────────────────────── JS 낱말 나누기 ─────────────────────────
class Tok:
    __slots__ = ('k', 'v', 'raw')
    def __init__(self, k, v, raw=None): self.k, self.v, self.raw = k, v, raw
    def __repr__(self): return f'{self.k}:{self.v!r}'


def _unescape(s):
    return re.sub(r'\\(.)', lambda m: {'n': '\n', 't': '\t', 'r': '\r'}.get(m.group(1), m.group(1)), s)


def lex(src, i=0, stop_brace=False, inner=None):
    """주석을 버리고 낱말 목록을 낸다. 템플릿은 Tok('tmpl', [글 | (WILD, 식 원문)]).
       stop_brace: 템플릿 ${ } 안 — 짝 맞는 } 에서 멈춘다. inner: 템플릿 식 안에서 나온 문자열 낱말을 모으는 곳."""
    toks = []; n = len(src); depth = 0
    while i < n:
        c = src[i]
        if c in ' \t\r\n﻿ ': i += 1; continue
        if c == '/' and src.startswith('//', i):
            j = src.find('\n', i); i = n if j < 0 else j; continue
        if c == '/' and src.startswith('/*', i):
            j = src.find('*/', i + 2); i = n if j < 0 else j + 2; continue
        if c in '\'"':
            j = i + 1; buf = []
            while j < n and src[j] != c and src[j] != '\n':
                if src[j] == '\\' and j + 1 < n: buf.append(src[j:j + 2]); j += 2; continue
                buf.append(src[j]); j += 1
            toks.append(Tok('str', _unescape(''.join(buf)))); i = j + 1; continue
        if c == '`':
            parts = []; buf = []; j = i + 1
            while j < n and src[j] != '`':
                if src[j] == '\\' and j + 1 < n: buf.append(src[j:j + 2]); j += 2; continue
                if src.startswith('${', j):
                    if buf: parts.append(_unescape(''.join(buf))); buf = []
                    sub, k = lex(src, j + 2, stop_brace=True, inner=inner)
                    for t in sub:
                        if t.k == 'str' and inner is not None: inner.append(t.v)
                    parts.append((WILD, src[j + 2:k].strip(), sub)); j = k + 1; continue
                buf.append(src[j]); j += 1
            if buf: parts.append(_unescape(''.join(buf)))
            toks.append(Tok('tmpl', parts)); i = j + 1; continue
        if c.isalpha() or c in '_$' or ord(c) > 127:
            j = i + 1
            while j < n and (src[j].isalnum() or src[j] in '_$' or ord(src[j]) > 127): j += 1
            toks.append(Tok('ident', src[i:j])); i = j; continue
        if c.isdigit() or (c == '.' and i + 1 < n and src[i + 1].isdigit()):
            j = i + 1
            while j < n and (src[j].isalnum() or src[j] in '._'): j += 1
            toks.append(Tok('num', src[i:j])); i = j; continue
        if c == '/':
            p = toks[-1] if toks else None
            is_re = (p is None or (p.k == 'punct' and p.v not in (')', ']', '}')) or (p.k == 'ident' and p.v in KEYWORDS_BEFORE_REGEX))
            if is_re:
                j = i + 1; cls = False
                while j < n and src[j] != '\n':
                    if src[j] == '\\': j += 2; continue
                    if src[j] == '[': cls = True
                    elif src[j] == ']': cls = False
                    elif src[j] == '/' and not cls: break
                    j += 1
                j += 1
                while j < n and src[j].isalpha(): j += 1
                toks.append(Tok('regex', src[i:j])); i = j; continue
        if stop_brace:
            if c == '{': depth += 1
            elif c == '}':
                if depth == 0: return toks, i
                depth -= 1
        for mp in MULTI_PUNCT:
            if src.startswith(mp, i):
                toks.append(Tok('punct', mp)); i += len(mp); break
        else:
            toks.append(Tok('punct', c)); i += 1
    return toks, i


# ───────────────────────── 이어 붙인 식 읽기 ─────────────────────────
def _skip_group(toks, j):
    """toks[j] 가 ( [ { 일 때 짝 맞는 닫힘 다음 자리"""
    op = toks[j].v; cl = {'(': ')', '[': ']', '{': '}', '?.(': ')'}[op]; d = 0
    while j < len(toks):
        t = toks[j]
        if t.k == 'punct':
            if t.v in ('(', '[', '{', '?.('): d += 1
            elif t.v in (')', ']', '}'):
                d -= 1
                if d == 0: return j + 1
        j += 1
    return j


def _operand(toks, j, consts):
    """j 에서 시작하는 피연산자 하나 → (몫 목록, 다음 자리) · 몫은 글 또는 WILD · 못 읽으면 None"""
    if j >= len(toks): return None, j
    t = toks[j]
    if t.k == 'str':
        nxt = toks[j + 1] if j + 1 < len(toks) else None
        if nxt is not None and nxt.k == 'punct' and nxt.v in ('.', '?.', '['): return [WILD], _postfix(toks, j + 1)
        return [t.v], j + 1
    if t.k == 'tmpl':
        parts = []
        for p in t.v:
            if isinstance(p, tuple):
                expr = p[1]
                parts.append(consts[expr] if re.fullmatch(r'[A-Za-z_$][\w$]*', expr or '') and expr in consts else WILD)
            else: parts.append(p)
        return parts, _postfix(toks, j + 1)
    if t.k in ('ident', 'num'):
        if t.k == 'ident' and t.v in ('new', 'typeof', 'await', 'void'):
            r, k = _operand(toks, j + 1, consts); return ([WILD], k) if r is not None else (None, j)
        k = _postfix(toks, j + 1)
        if k == j + 1 and t.k == 'ident' and t.v in consts: return [consts[t.v]], k
        return [WILD], k
    if t.k == 'punct' and t.v in ('(', '['):
        return [WILD], _postfix(toks, _skip_group(toks, j))
    if t.k == 'punct' and t.v in ('!', '-', '+', '~'):
        r, k = _operand(toks, j + 1, consts); return ([WILD], k) if r is not None else (None, j)
    return None, j


def _postfix(toks, k):
    while k < len(toks):
        t = toks[k]
        if t.k == 'punct' and t.v in ('.', '?.') and k + 1 < len(toks) and toks[k + 1].k == 'ident': k += 2; continue
        if t.k == 'punct' and t.v in ('(', '[', '?.('): k = _skip_group(toks, k); continue
        if t.k == 'tmpl': k += 1; continue   # 태그 템플릿
        break
    return k


def chains(toks, consts):
    """`a + b + c` 식을 몫 목록으로. 몫이 둘 넘고 글이 하나라도 있으면 낸다."""
    out = []; j = 0; n = len(toks)
    while j < n:
        prev = toks[j - 1] if j else None
        if prev is not None and prev.k == 'punct' and prev.v in ('.', '?.', '+'):
            j += 1; continue
        parts, k = _operand(toks, j, consts)
        if parts is None: j += 1; continue
        seq = [parts]; kk = k
        while kk < n and toks[kk].k == 'punct' and toks[kk].v == '+':
            p2, k2 = _operand(toks, kk + 1, consts)
            if p2 is None: break
            seq.append(p2); kk = k2
        flat = [x for p in seq for x in p]
        tmpl_expr = any(toks[x].k == 'tmpl' and any(isinstance(q, tuple) for q in toks[x].v) for x in range(j, min(kk, n)))
        if any(x != WILD for x in flat) and (len(seq) > 1 or WILD in flat or tmpl_expr):
            out.append(flat)
        j += 1     # 한 칸씩 — 부르기 괄호 안(`charLoad(\`${CHAR_MESH}/…\`)`)도 본다. 앞이 '+' 인 자리는 위에서 건너뛴다
    return out


def consts_of(toks):
    """같은 파일의 `const|let|var 이름 = '글'` (글 하나 또는 글끼리만 이은 것) → {이름: 글} · 값이 둘로 갈리면 버린다"""
    seen = {}; bad = set()
    for j in range(len(toks) - 3):
        if toks[j].k == 'ident' and toks[j].v in ('const', 'let', 'var') and toks[j + 1].k == 'ident' and toks[j + 2].k == 'punct' and toks[j + 2].v == '=':
            k = j + 3; vals = []
            while k < len(toks) and toks[k].k == 'str':
                vals.append(toks[k].v); k += 1
                if k < len(toks) and toks[k].k == 'punct' and toks[k].v == '+': k += 1; continue
                break
            end = toks[k] if k < len(toks) else None
            if vals and (end is None or (end.k == 'punct' and end.v in (';', ',', ')')) or end.k == 'ident'):
                name = toks[j + 1].v; v = ''.join(vals)
                if name in seen and seen[name] != v: bad.add(name)
                seen[name] = v
    return {k: v for k, v in seen.items() if k not in bad}


# ───────────────────────── 저장소 ─────────────────────────
def tracked(T=None):
    """T(gitrev.tree) 를 주면 그 커밋 나무, 아니면 지금 색인(ls-files)"""
    if T is not None: files = set(T)
    else:
        out = subprocess.run(['git', '-C', ROOT, 'ls-files', '-z'], capture_output=True, check=True).stdout
        files = set(p for p in out.decode('utf8').split('\0') if p)
    dirs = set()
    for f in files:
        d = posixpath.dirname(f)
        while d and d not in dirs: dirs.add(d); d = posixpath.dirname(d)
    return files, dirs


def norm(base_dir, s):
    """문자열 s 를 base_dir(저장소 안 폴더) 기준으로 푼다 → 저장소 상대 경로 또는 None"""
    s = s.split('?')[0].split('#')[0]
    if not s or re.match(r'^[a-z]+:', s, re.I) or s.startswith('//'): return None
    if s.startswith('/'): p = posixpath.normpath(s.lstrip('/'))
    else: p = posixpath.normpath(posixpath.join(base_dir, s)) if base_dir else posixpath.normpath(s)
    if p.startswith('..') or p == '.': return '' if p == '.' else None
    return p


TOPS = ('assets', 'data', 'src', 'vendor', 'play')
CUT_RE = re.compile(r'((?:\.\.?/)*(?:' + '|'.join(TOPS) + r')/[^\s"\'()<>`,;]*)')


def cut_path(s):
    """글 가운데 든 길만 떼어 낸다 — 'url(./assets/ui/x.png)' · '<img src="./assets/…">' 꼴. 와일드카드(\\0)는 길 안 글로 친다."""
    if not re.search(r'[\s"\'()<>`]', s): return s
    m = CUT_RE.search(s)
    return m.group(1) if m else s


def is_external(s):
    return bool(re.match(r'^(https?:)?//', s)) or s.startswith(('data:', 'blob:', 'mailto:', 'javascript:'))


# ───────────────────────── html 읽기 ─────────────────────────
SCRIPT_RE = re.compile(r'<script\b([^>]*)>(.*?)</script\s*>', re.S | re.I)
STYLE_RE = re.compile(r'<style\b[^>]*>(.*?)</style\s*>', re.S | re.I)
ATTR_RE = re.compile(r'\b(src|href|content|poster|data-src)\s*=\s*("([^"]*)"|\'([^\']*)\')', re.I)
URL_RE = re.compile(r'url\(\s*([\'"]?)([^\'")]+)\1\s*\)', re.I)
STYLE_ATTR_RE = re.compile(r'\bstyle\s*=\s*"([^"]*)"', re.I)


def split_html(text):
    """→ (속성 값 글들, css 글들, js 글들(안에 든 스크립트))"""
    js = []; attrs = []; css = []
    for m in SCRIPT_RE.finditer(text):
        a = m.group(1)
        if re.search(r'type\s*=\s*["\']?(importmap)', a, re.I):
            try:
                im = json.loads(m.group(2))
                attrs.extend(v for v in (im.get('imports') or {}).values() if isinstance(v, str))
            except Exception: pass
            continue
        if re.search(r'type\s*=\s*["\']?(text/template|x-shader|text/plain)', a, re.I): continue
        js.append(m.group(2))
    rest = SCRIPT_RE.sub(lambda m: '<script' + m.group(1) + '></script>', text)
    for m in STYLE_RE.finditer(rest): css.append(m.group(1))
    rest2 = STYLE_RE.sub('', rest)
    for m in ATTR_RE.finditer(rest2): attrs.append(m.group(3) if m.group(3) is not None else m.group(4))
    for m in STYLE_ATTR_RE.finditer(rest2): css.append(m.group(1))
    return attrs, css, js


# ───────────────────────── 본체 ─────────────────────────
def run(T=None, blobs=None):
    """T · blobs 를 주면 그 커밋에서 읽는다(작업 트리 안 봄)"""
    files, dirs = tracked(T)
    if T is not None: exists = lambda p: p is not None and p in files
    else: exists = lambda p: p is not None and p in files and os.path.isfile(os.path.join(ROOT, p))

    def read_text(f):
        """작업 트리 open(텍스트 모드)과 같은 줄끝으로 맞춘다 — \\r\\n · \\r → \\n"""
        if T is None:
            return open(os.path.join(ROOT, f), encoding='utf8', errors='replace').read()
        if f not in T: raise OSError(f'커밋에 없음: {f}')
        return blobs.get(T[f][1]).decode('utf8', 'replace').replace('\r\n', '\n').replace('\r', '\n')
    reasons = {}
    def add(p, why):
        r = reasons.setdefault(p, [])
        if len(r) < 6 and why not in r: r.append(why)
    names, tails, pats = [], [], []
    externals = set()
    queue = list(STARTS); seen = set()
    for s in STARTS: add(s, '출발점')
    bases = {}   # 폴더 → 처음 나온 곳
    by_dir = {}
    for fp in files: by_dir.setdefault(posixpath.dirname(fp), []).append(fp)
    unresolved = {}; empty_pats = {}; broad_pats = {}
    lits = set()            # 코드 · data 에 나온 낱말 전부(넓은 틀의 «이름이 보이나» 확인용)
    stem_pats = {}          # 폴더 없는 이어 붙임(예: 'ev_moveout_' + b) → 정규식
    wide = {}               # 넓은 틀(폴더/*.png 꼴) → (뿌리들, 몫, 나온 곳) — 다 읽은 뒤 판정
    dropped = {}            # 넓은 틀에만 맞고 이름이 안 보여 뺀 것

    def cands(src_file, s):
        out = []
        for base in (posixpath.dirname(src_file), ''):
            p = norm(base, s)
            if p is not None and p not in out: out.append(p)
        return out

    def enqueue(p):
        if p.rsplit('.', 1)[-1].lower() in CODE_EXTS and p not in seen and p not in queue: queue.append(p)

    def take_string(src_file, s, from_json=False):
        if not isinstance(s, str) or not s or len(s) > 300 or '\n' in s: return
        lits.add(s)
        if is_external(s):
            if re.match(r'^(https?:)?//', s): externals.add(s.split('#')[0])
            return
        s2 = cut_path(s).split('?')[0].split('#')[0]
        if EXT_RE.search(s2):
            if ' ' in s2.strip() or posixpath.basename(s2).startswith('.'): return   # '.png' 같은 확장자 낱말은 이름이 아니다
            names.append((s2, src_file))
        elif s2.endswith('/') and not from_json:
            tails.append((s2, src_file))

    def scan_js(src_file, text):
        inner = []
        toks, _ = lex(text, inner=inner)
        consts = consts_of(toks)
        for t in toks:
            if t.k == 'str': take_string(src_file, t.v)
            elif t.k == 'tmpl' and len(t.v) == 1 and not isinstance(t.v[0], tuple): take_string(src_file, t.v[0])
        for s in inner: take_string(src_file, s)
        for c in consts.values(): take_string(src_file, c)
        for parts in chains(toks, consts):
            if WILD in parts: pats.append((parts, src_file))
            else: take_string(src_file, ''.join(parts))     # 상수를 넣어 온전해진 이름(`${CHAR_MESH}/char_mascot_sprout.glb`)

    def pat_text(parts):
        j = cut_path(''.join(parts))
        parts = [WILD if ch == WILD else ch for ch in j]
        out = []
        for x in parts:
            if x == WILD:
                if not out or out[-1] != WILD: out.append(WILD)
            elif out and out[-1] != WILD: out[-1] += x
            else: out.append(x)
        return out

    state = dict(nb=-1, ni=0, np=0)

    def match_pattern(parts, src):
        pt = pat_text(parts)
        key = (tuple(pt), src)
        if WILD not in pt: return
        if len(pt) == 2 and pt[1] == WILD and pt[0].endswith('/'): return       # 바탕 폴더(위에서 다룸)
        lit = [x for x in pt if x != WILD]
        pathy = (any('/' in x for x in lit) or any(EXT_RE.search(x) for x in lit)) and not re.search(r'[\s"\'<>|]', ''.join(lit))
        if not pathy:
            meat = ''.join(lit).strip('_-. ')
            if len(meat) >= 3 and re.fullmatch(r'[\w./-]+', ''.join(lit)):
                stem_pats[key] = re.compile('^' + ''.join('(.+?)' if x == WILD else re.escape(x) for x in pt) + r'(\.[a-z0-9]+)?$', re.I)
            return
        head = pt[0] if pt[0] != WILD else ''
        if '/' in head:
            dpart, first = head.rsplit('/', 1)
            roots = cands(src, dpart + '/')
            if not any(r in dirs for r in roots if r):        # 'skins/' + id 꼴 — 앞 폴더가 바탕 폴더 아래에 있다
                roots += [norm(b, dpart) for b in list(bases)]
            rest = [first] + pt[1:]
        else:
            meat = re.sub(r'\.[a-z0-9]+$', '', ''.join(lit), flags=re.I).strip('_-./')
            if len(meat) < 3:
                broad_pats[key] = '글이 확장자뿐 — 너무 넓어 건너뜀'; return
            roots = list(bases) + cands(src, './')
            rest = pt
        rx = ''.join('[^/]*' if x == WILD else re.escape(x) for x in rest)
        if rx == '[^/]*' and '/' not in head: broad_pats[key] = '틀이 폴더 전부 — 건너뜀'; return
        # 넓은 틀: 마지막 칸의 글이 확장자뿐(폴더/*.png) — 그 폴더 파일을 다 넣으면 옛 판 · 후보까지 딸려 온다 → 다 읽은 뒤 이름 낱말로 가른다
        last_lit = ''.join(x for x in rest if x != WILD)
        if '/' not in last_lit and re.fullmatch(r'(\.[a-z0-9]+)?', last_lit, re.I) and WILD in rest:
            wide[key] = (list(dict.fromkeys(roots)), rest, pt, src); return
        creg = re.compile('^' + rx + '$'); hit = 0
        for r in dict.fromkeys(roots):
            if r is None or (r and r not in dirs): continue
            pre = (r + '/') if r else ''
            deep = any('/' in x for x in rest if x != WILD)   # 와일드카드 뒤에 폴더가 이어지면 아래 폴더까지
            pool = [fp for fp in files if fp.startswith(pre)] if deep else by_dir.get(r, ())
            for fp in pool:
                if creg.match(fp[len(pre):]) and exists(fp):
                    add(fp, f'틀 {"".join("*" if x == WILD else x for x in pt)!r} ← {src}'); enqueue(fp); hit += 1
        if hit: empty_pats.pop(key, None)
        else: empty_pats[key] = True

    def match_name(s, src):
        hit = False
        for p in cands(src, s):
            if exists(p): add(p, f'이름 {s!r} ← {src}'); enqueue(p); hit = True
        for b in list(bases):
            p = norm(b, s)
            if exists(p): add(p, f'이름 {s!r} + 바탕 {b}/ ← {src}'); enqueue(p); hit = True
        if hit: unresolved.pop((s, src), None)
        else: unresolved[(s, src)] = True

    def resolve_all():
        # ① 바탕 폴더
        for s, src in tails:
            for p in cands(src, s):
                if p in dirs and p not in bases: bases[p] = f'{src}: {s!r}'
        for parts, src in pats:
            pt = pat_text(parts)
            if len(pt) == 2 and pt[1] == WILD and pt[0].endswith('/'):
                for p in cands(src, pt[0]):
                    if p in dirs and p not in bases: bases[p] = f'{src}: {pt[0]!r} + …'
        grew = len(bases) != state['nb']; state['nb'] = len(bases)
        # ② 새 이름 · 틀 — 바탕 폴더가 늘었으면 못 푼 것까지 다시
        todo_n = names[state['ni']:] + ([k for k in list(unresolved)] if grew else [])
        todo_p = pats[state['np']:] + ([(list(k[0]), k[1]) for k in list(empty_pats)] if grew else [])
        state['ni'], state['np'] = len(names), len(pats)
        for s, src in dict.fromkeys(todo_n): match_name(s, src)
        seen_p = set()
        for parts, src in todo_p:
            k = (tuple(pat_text(parts)), src)
            if k in seen_p: continue
            seen_p.add(k); match_pattern(parts, src)

    def confirmed(fp, rest):
        base = posixpath.basename(fp); stem = re.sub(r'\.[a-z0-9]+$', '', base, flags=re.I)
        if stem in lits or base in lits: return 'stem'
        # 폴더 없는 이어 붙임(줄기 틀)에 맞고, 그 와일드카드 몫이 낱말(또는 숫자)이면
        for rx in stem_pats.values():
            mm = rx.match(base) or rx.match(stem)
            if mm:
                caps = [g for g in mm.groups()[:-1] if g is not None] if mm.groups() else []
                if all(c in lits or c.isdigit() for c in caps): return 'pat'
        return None

    def judge_wide():
        for key, (roots, rest, pt, src) in list(wide.items()):
            creg = re.compile('^' + ''.join('[^/]*' if x == WILD else re.escape(x) for x in rest) + '$')
            cand = []
            for r in roots:
                if r is None or (r and r not in dirs): continue
                pre = (r + '/') if r else ''
                cand += [fp for fp in by_dir.get(r, ()) if creg.match(fp[len(pre):]) and exists(fp)]
            if not cand: empty_pats[key] = True; continue
            ok = [(fp, confirmed(fp, rest)) for fp in cand]
            good = [fp for fp, c in ok if c]
            label = ''.join('*' if x == WILD else x for x in pt)
            if good:
                for fp in good:
                    add(fp, f'넓은 틀 {label!r} + 이름 낱말 ← {src}'); enqueue(fp); dropped.pop(fp, None)
                for fp, c in ok:
                    if not c and fp not in reasons: dropped[fp] = f'넓은 틀 {label!r} ← {src} (이름 낱말이 코드 · data 에 없음)'
            else:
                for fp in cand: add(fp, f'넓은 틀 {label!r} (이름 낱말이 하나도 안 보여 다 넣음) ← {src}'); enqueue(fp)

    while True:
      while queue:
          f = queue.pop(0)
          if f in seen: continue
          seen.add(f)
          if f in NOSCAN:
              add(f, f'(통째로는 안 읽음: {NOSCAN[f]["why"]})')
              try:
                  for nm in NOSCAN[f]['pick'](json.loads(read_text(f))): take_string(f, nm, from_json=True)
              except Exception as e: unresolved[(f'(고르기 실패 {e})', f)] = True
              resolve_all()
              continue
          try: text = read_text(f)
          except OSError: continue
          ext = f.rsplit('.', 1)[-1].lower()
          if ext == 'html':
              attrs, css, js = split_html(text)
              for a in attrs: take_string(f, a)
              for c in css:
                  for m in URL_RE.finditer(c): take_string(f, m.group(2))
              for j in js: scan_js(f, j)
          elif ext in ('js', 'mjs'): scan_js(f, text)
          elif ext == 'css':
              for m in URL_RE.finditer(text): take_string(f, m.group(2))
          if ext != 'json':
              resolve_all()
              if not queue: judge_wide()
              continue
          if ext == 'json':
              try: data = json.loads(text)
              except Exception: data = None
              def walk(v):
                  if isinstance(v, str): take_string(f, v, from_json=True)
                  elif isinstance(v, list):
                      for x in v: walk(x)
                  elif isinstance(v, dict):
                      for k, x in v.items():
                          if isinstance(k, str) and (k.startswith('_') or k in JSON_SKIP_KEYS): continue
                          if isinstance(k, str): lits.add(k)
                          walk(x)
              walk(data)
          resolve_all()
          if not queue: judge_wide()
      resolve_all(); judge_wide()
      if not queue: break

    # 폴더째 담는 곳(WHOLE_DIRS) — 이름 판정과 상관없이
    for wd, w in WHOLE_DIRS.items():
        for fp in by_dir.get(wd, []):
            if fp.rsplit('.', 1)[-1].lower() in w['ext']: add(fp, f"폴더째 '{wd}/*.{'|'.join(w['ext'])}' — {w['why']}")
    def pt_str(key): return ''.join('*' if x == WILD else x for x in key[0])
    return dict(
        files={p: reasons[p] for p in sorted(reasons) if exists(p)},
        dropped={p: w for p, w in sorted(dropped.items()) if p not in reasons},
        bases=bases,
        unresolved=sorted({(s, src) for (s, src) in unresolved}),
        empty_patterns=sorted({(pt_str(k), k[1]) for k in empty_pats}),
        broad_patterns=sorted({(pt_str(k), k[1], why) for k, why in broad_pats.items()}),
        externals=sorted(externals),
        scanned=sorted(seen),
    )


def group_of(p):
    parts = p.split('/')
    if len(parts) == 1: return '(맨 위)'
    if parts[0] == 'assets': return '/'.join(parts[:3]) if len(parts) > 3 else '/'.join(parts[:2])
    return '/'.join(parts[:2]) if len(parts) > 2 else parts[0]


def main():
    try: sys.stdout.reconfigure(encoding='utf-8')
    except Exception: pass
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(ROOT, '_out', 'friend_pack'))
    ap.add_argument('--why', default=None)
    ap.add_argument('--rev', default=None, help='이 커밋의 나무 · 블롭에서 읽는다(작업 트리 안 봄)')
    a = ap.parse_args()
    t0 = time.time()
    if a.rev:
        try: revh = gitrev.resolve(a.rev)
        except ValueError as e: print('⛔', e); sys.exit(2)
        T = gitrev.tree(revh)
        with gitrev.Blobs() as B:
            R = run(T, B); build = gitrev.build_at(revh, T, B)
        size_of = lambda p: T[p][2]
        head = revh[:8]
    else:
        revh = None; T = None
        R = run()
        size_of = lambda p: os.path.getsize(os.path.join(ROOT, p))
        try: head = subprocess.run(['git', '-C', ROOT, 'rev-parse', '--short=8', 'HEAD'], capture_output=True, text=True).stdout.strip()
        except Exception: head = '?'
        try: build = gitrev.build_of_bytes(open(os.path.join(ROOT, 'game.html'), 'rb').read())
        except OSError: build = None
    if a.why:
        print(a.why, '→', json.dumps(R['files'].get(a.why, '목록에 없음'), ensure_ascii=False, indent=1)); return
    rows = [(p, size_of(p)) for p in R['files']]
    total = sum(b for _, b in rows)
    groups = {}
    for p, b in rows:
        g = groups.setdefault(group_of(p), [0, 0]); g[0] += 1; g[1] += b
    stamp = time.strftime('%Y%m%d-%H%M%S')
    os.makedirs(a.out, exist_ok=True)
    base = os.path.join(a.out, f'game_files-{stamp}' + (f'-{revh[:8]}' if revh else ''))
    doc = dict(tool='tools/pack/game_files.py', made=time.strftime('%Y-%m-%d %H:%M:%S'), head=head,
               rev=revh, source=('commit' if revh else 'worktree'), build=build, starts=STARTS,
               count=len(rows), bytes=total,
               files=[dict(path=p, bytes=b, why=R['files'][p]) | (dict(oid=T[p][1]) if T is not None else {}) for p, b in rows],
               groups={g: dict(count=v[0], bytes=v[1]) for g, v in sorted(groups.items(), key=lambda x: -x[1][1])},
               dropped=[dict(path=p, bytes=size_of(p), why=w) for p, w in R['dropped'].items()],
               bases=R['bases'], unresolved=[dict(name=s, src=src) for s, src in R['unresolved']],
               empty_patterns=[dict(pattern=s, src=src) for s, src in R['empty_patterns']],
               broad_patterns=[dict(pattern=s, src=src, why=w) for s, src, w in R['broad_patterns']],
               externals=R['externals'], scanned=R['scanned'], noscan={k: v['why'] for k, v in NOSCAN.items()})
    with open(base + '.json', 'x', encoding='utf8', newline='\n') as fh: json.dump(doc, fh, ensure_ascii=False, indent=1)
    src_lab = f'커밋 {revh[:8]}(나무 · 블롭에서 읽음)' if revh else f'작업 트리(HEAD {head})'
    L = [f'# 게임이 부를 수 있는 파일 — {doc["made"]} · {src_lab} · 판 번호 {build or "없음"}', '',
         f'출발점 {", ".join(STARTS)} · 파일 {len(rows)} · 합 {total/1e6:.1f}MB · 읽은 코드·data {len(R["scanned"])} · 걸린 {time.time()-t0:.1f}초', '',
         '| 갈래 | 파일 | MB |', '|---|---:|---:|']
    for g, v in sorted(groups.items(), key=lambda x: -x[1][1]): L.append(f'| {g} | {v[0]} | {v[1]/1e6:.2f} |')
    dsz = sum(size_of(p) for p in R['dropped'])
    L += ['', f'넓은 틀에만 맞고 이름이 안 보여 뺀 것 {len(R["dropped"])} · {dsz/1e6:.1f}MB (game_files_net.mjs 가 켜서 받은 것과 맞대 본다)']
    L += ['', f'못 푼 이름 {len(R["unresolved"])} · 맞는 파일 없는 틀 {len(R["empty_patterns"])} · 넓어서 건너뛴 틀 {len(R["broad_patterns"])} · 바깥 주소 {len(R["externals"])}', '']
    if R['dropped']:
        L.append('뺀 것(넓은 틀에만 맞음 · 앞 80):')
        L += [f'- `{p}` {size_of(p)/1e6:.2f}MB' for p in list(R['dropped'])[:80]]
        L.append('')
    if R['unresolved']:
        L.append('못 푼 이름(앞 40):'); L += [f'- `{s}` ← {src}' for s, src in R['unresolved'][:40]]
    if R['broad_patterns']:
        L.append(''); L.append('넓어서 건너뛴 틀:'); L += [f'- `{s}` ← {src} ({w})' for s, src, w in R['broad_patterns'][:40]]
    if R['externals']:
        L.append(''); L.append('바깥 주소(친구 판도 인터넷에서 받는다):'); L += [f'- {u}' for u in R['externals']]
    with open(base + '.md', 'x', encoding='utf8', newline='\n') as fh: fh.write('\n'.join(L) + '\n')
    print('\n'.join(L[:4 + len(groups) + 3]))
    print('★ 목록:', base + '.json')


if __name__ == '__main__':
    main()
