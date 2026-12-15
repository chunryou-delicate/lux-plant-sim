/* tools/test_build_stamp.mjs — 판 번호가 낡지 않았나(core 12-16 A5 · 총괄 00:0x «낡으면 잡는 검사»)
   ㉮ game.html meta byeot-build 가 있고 «YYYY-MM-DD» 로 시작한다
   ㉯ 그 날짜가 game.html · src/ 를 마지막으로 바꾼 커밋 날(이 컴퓨터 때)보다 앞서지 않는다 — 깃이 없는 고정 복사본에서는 ㉯ 를 건너뛴다(그 줄을 적는다)
   빨강이면: node tools/stamp_build.mjs 로 갈고 같이 커밋한다 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? 'OK  ' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; };
const s = fs.readFileSync(path.join(ROOT, 'game.html'), 'utf8');
const m = s.match(/<meta name="byeot-build" content="([^"]*)">/);
const v = m ? m[1] : null, day = v && /^(\d{4}-\d{2}-\d{2})/.test(v) ? v.slice(0, 10) : null;
ok(!!day, '㉮ meta byeot-build 가 «YYYY-MM-DD…» 꼴', JSON.stringify(v));
let last = null;
try { last = execFileSync('git', ['-C', ROOT, 'log', '-1', '--format=%cd', '--date=format-local:%Y-%m-%d', '--', 'game.html', 'src'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || null; } catch { last = null; }
if (!last) console.log('건너뜀  ㉯ 깃이 없다(고정 복사본) — 커밋 날과 못 견줌');
else ok(!!day && day >= last, `㉯ 판 번호 날(${day}) ≥ game.html · src 마지막 커밋 날(${last}) — 낡았으면 node tools/stamp_build.mjs`);
console.log(bad ? `\ntest_build_stamp: 빨강 ${bad}` : '\ntest_build_stamp: 다 통과');
process.exit(bad ? 1 : 0);
