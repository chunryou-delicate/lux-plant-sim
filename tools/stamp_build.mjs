/* tools/stamp_build.mjs — 판 번호(game.html meta byeot-build)를 지금 때로 간다(core 12-16 A5 · 총괄 00:0x «올릴 때마다 바꾸는 길»)
   [나] → [💬 의견 보내기] 글 첫 줄 «판 …» 과 판 아래 «이 판: …»(§showBuild)가 이 값을 읽는다 — 친구가 보낸 글이 어느 판인지 가른다.
   사용: node tools/stamp_build.mjs [꼬리]   → 2026-12-16T0130 · 꼬리를 주면 2026-12-16T0130-a5
   ⚠ meta 한 줄만 바꾼다(줄끝 그대로) · 낡으면 tools/test_build_stamp.mjs 가 빨강 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const f = path.join(ROOT, 'game.html');
const s = fs.readFileSync(f, 'utf8');
const re = /<meta name="byeot-build" content="([^"]*)">/;
const m = s.match(re);
if (!m) { console.error('game.html 에 meta byeot-build 가 없습니다'); process.exit(2); }
const d = new Date(), p = n => String(n).padStart(2, '0');
const tail = process.argv[2] ? '-' + String(process.argv[2]).replace(/[^a-z0-9_-]/gi, '') : '';
const v = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}${tail}`;
fs.writeFileSync(f, s.replace(re, `<meta name="byeot-build" content="${v}">`));
console.log(`byeot-build ${m[1]} → ${v}`);
