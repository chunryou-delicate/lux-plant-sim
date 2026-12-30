/* test_postfx_frame.mjs — 후처리가 three 의 틀 번호(renderer.info.render.frame)를 되돌려 쓰지 않는다
   왜: three r128 은 이 번호로 «이 기하를 이번 틀에 올렸나»를 본다(WebGLObjects.update). 되돌리면 덧칠이 이미 쓴 번호와 겹쳐
   다시 지은 화분 · 줄기를 안 올린다 → 컴퓨터 화면에서 몬스테라가 사라졌다(12-30 · 공개 판 b14 에서도 Day 14 부터). 자 pot_pc_days.mjs */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1');
const bad = s => (strip(s).match(/\b(?:ir|info\.render|render)\.frame\s*(?:=(?!=)|\+=|-=|\+\+|--)/g) || []);
let red = 0; const ok = (c, m) => { console.log((c ? '  ok  ' : '  빨강 ') + m); if (!c) red++; };
ok(bad('ir.frame = snap.frame; ir.calls = 1;').length === 1, '자가 옛 줄을 잡는다');
ok(bad('snap.frame = ir.frame; /* ir.frame = 1 */ if (ir.frame === 2) {}').length === 0, '읽기 · 주석 · 견줌은 안 잡는다');
const dir = path.join(ROOT, 'src/render3d'); let n = 0;
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) { n++; const b = bad(fs.readFileSync(path.join(dir, f), 'utf8')); if (b.length) ok(false, f + ' 이 틀 번호에 쓴다: ' + b.join(' · ')); }
const rv = bad(fs.readFileSync(path.join(ROOT, 'src/game/room_view.js'), 'utf8')); ok(!rv.length, 'room_view.js 도 안 쓴다'); ok(n > 5, 'src/render3d 파일 ' + n + '개를 봤다');
console.log(red ? '빨강 ' + red : '모두 초록'); process.exit(red ? 1 : 0);
