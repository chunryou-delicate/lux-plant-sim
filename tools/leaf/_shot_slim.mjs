/* tools/leaf/_shot_slim.mjs — 원본 GLB(a)와 glb_slim 판(b)을 glb_ab.html 로 «같은 크기 · 같은 카메라»에 한 장씩 찍는다([Asset] 12-16)
   쓰기: BYEOT_URL=http://127.0.0.1:8994 node tools/leaf/_shot_slim.mjs <OUT 폴더> <a 폴더 url> <b 폴더 url> 이름1:모드1+모드2 …
   찍는 각 = VIEWS(기본 3q,front) · 크기 = SIZES(기본 1000,320) · 파일 = OUT/<이름>_<각>_<모드>_<크기>_<a|b>.png
   ⛔ 아무것도 안 고친다(사진만 OUT 에). */
import { launch, sleep } from '../test_cdp.mjs';
import fs from 'node:fs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:8994';
const [OUT, DA, DB, ...items] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const page = await launch({ width: 1000, height: 1000, dpr: 1 });
let bad = 0;
for (const it of items) {
  const [name, modes] = it.split(':');
  for (const view of (process.env.VIEWS || '3q,front').split(','))
    for (const mode of (modes || 'raw').split('+'))
      for (const sz of (process.env.SIZES || '1000,320').split(',').map(Number))
        for (const [tag, dir] of [['a', DA], ['b', DB]]) {
          const q = `u=${dir}/${name}.glb&view=${view}&mode=${mode}&size=${sz}x${sz}`;
          await page.goto(`${BASE}/tools/leaf/glb_ab.html?${q}`);
          await page.waitFor('window.__ready === true', 60000, 150);
          const err = await page.eval('window.__err || ""'); if (err) { console.log('FAIL', name, view, mode, tag, err); bad++; continue; }
          const info = await page.eval('JSON.stringify(window.__info)');
          const f = `${OUT}/${name}_${view}_${mode}_${sz}_${tag}.png`; await page.shot(f);
          console.log('ok', f.split('/').pop(), info);
          await sleep(60);
        }
}
process.exit(bad ? 1 : 0);
