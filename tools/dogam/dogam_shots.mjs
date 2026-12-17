/* tools/dogam/dogam_shots.mjs — 도감 칸 원판을 찍는다 ([빛식물] Asset · 2026-12-16 · Plan 도감 §7 · 총괄)

     python tools/serve.py <포트>          (저장소 맨 위에서 · 127.0.0.1)
     node tools/dogam/dogam_shots.mjs <차림 json> <낼 폴더(새 이름)> [--url=http://127.0.0.1:<포트>] [--size=768] [--cm=room|linear]

   차림 json: [{ "name": "bean_l", "recipe": { "kind": "bean_siru", "stage": "l", "p01": 1 } }, …]
   내는 것: <폴더>/<name>.png (투명 바탕 원판 · 크기 --size) — 256² webp 는 dogam_pack.py 가 만든다.
   ⚠ 헤드리스 크롬을 띄운다 — 부르는 쪽이 크롬 잠금(byeot-chrome-lock.sh)을 잡는다. 지우는 것 없음 · 폴더가 있으면 멈춘다. */
import { launch } from '../test_cdp.mjs';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const flag = (k, d) => { const f = process.argv.slice(2).find(a => a.startsWith(`--${k}=`)); return f ? f.slice(k.length + 3) : d; };
if (args.length < 2) { console.error('쓰는 법: node tools/dogam/dogam_shots.mjs <차림 json> <새 폴더> [--url=…] [--size=768]'); process.exit(2); }
const jobs = JSON.parse(fs.readFileSync(args[0], 'utf8'));
const out = path.resolve(args[1]);
if (fs.existsSync(out)) { console.error('⛔ 이미 있습니다(새 이름으로):', out); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const BASE = flag('url', 'http://127.0.0.1:8963'), SIZE = flag('size', '768'), CM = flag('cm', 'room');   // cm=linear → 12-16 첫 판 색

const page = await launch({ width: 800, height: 800, dpr: 1, mobile: false });
console.log('GL', page.gl, page.glRenderer);
await page.goto(`${BASE}/tools/dogam/dogam_shots.html?size=${SIZE}&cm=${CM}`);
await page.waitFor('window.__ready === true && typeof window.__asm === "function"', 60000, 200);
let ok = 0, bad = 0;
for (const j of jobs) {
  await page.eval(`window.__shot(${JSON.stringify(j.recipe)})`, false);
  await page.waitFor('window.__done === true', 120000, 100);
  const err = await page.eval('window.__err');
  if (err) { console.log(`FAIL ${j.name} — ${String(err).slice(0, 300)}`); bad++; continue; }
  const b64 = String(await page.eval('window.__png')).split(',')[1];
  const f = path.join(out, `${j.name}.png`);
  fs.writeFileSync(f, Buffer.from(b64, 'base64'), { flag: 'wx' });
  ok++; console.log(`  ok ${j.name}`);
}
await page.close();
console.log(`찍음 ${ok} · 못 찍음 ${bad} → ${out}`);
process.exit(bad ? 1 : 0);
