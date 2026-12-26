/* tools/probe_hero_finger.mjs — core 12-27 f5 : 첫날 «내 캐릭터를 눌러 보세요» 손가락이 «사람 손으로» 눌리나
   새 판에서 손가락이 짚는 것만 진짜 입력(폰 = 터치 · PC = 마우스)으로 누른다 — el.click() 은 안 쓴다(방 그림 위의 점 손가락은 누를 요소가 없다).
   재는 것  ① 손가락이 캐릭터를 짚나(손끝과 몸의 거리)  ② 손 그림이 짚는 데를 누르면 골라지나  ③ «여기를 눌러 걸어가 보세요»를 누르면 정말 걷나 · 배움이 적히나 · 손가락이 다음으로 넘어가나
   FORMS=360x740t,390x844t,1280x900m (t 터치 · m 마우스) · OUT · BYEOT_URL */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const FORMS = (process.env.FORMS || '360x740t,390x844t,1280x900m').split(',');
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const exc = []; const ok = (c, m, d) => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d === undefined ? '' : '  → ' + (typeof d === 'string' ? d : JSON.stringify(d))}`); if (!c) bad++; return c; };
for (const F of FORMS) { const [, w, h, k] = F.match(/^(\d+)x(\d+)([tm])$/), W = +w, H = +h, touch = k === 't';
  console.log(`\n== ${F} ${touch ? '진짜 터치' : '진짜 마우스'}`);
  const page = await launch({ width: W, height: H, dpr: touch ? 2 : 1, mobile: touch });
  page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(`${F} ` + String((p.exceptionDetails.exception || {}).description || p.exceptionDetails.text).split('\n')[0]); });
  await page.send('Runtime.enable'); if (touch) await page.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  const J = async js => { const r = JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify((await (${js})) ?? null); } catch(e) { return JSON.stringify({탈:e.message}); } })()`)); if (r && r.탈) { ok(false, '자의 탈', r.탈); } return r; };
  const tap = async (x, y, after = 1300) => { x = Math.round(x); y = Math.round(y);
    if (touch) { await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(70); await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else { for (const [type, buttons] of [['mouseMoved', 0], ['mousePressed', 1], ['mouseReleased', 0]]) { await page.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount: 1 }); await sleep(60); } } await sleep(after); };
  const st = () => J(`(()=>{ const q=s=>document.querySelector(s), hi=q('#hint'), t=q('.hintTarget'), cr=q('#roomCanvas').getBoundingClientRect(), hr=q('#hint .hand').getBoundingClientRect(), tr=t&&t.getBoundingClientRect(), S=window.__S();
    const c=(window.__rv.characters()||[]).find(x=>x&&x.walkable), p=c&&window.__rv.screenPosOf(c.id); let walk=null; try{ walk=JSON.parse(localStorage.getItem('byeot.coach')||'[]').includes('walk'); }catch(e){}
    return { talk:q('#stage').classList.contains('talking'), guide:q('#guide').classList.contains('on'), on:hi.classList.contains('on'), say:(q('#hint .say').textContent||'').trim(), cls:hi.className, tid:t?(t.id||t.className):null, t:tr?{x:tr.left+tr.width/2,y:tr.top+tr.height/2}:null,
      hand:{x:hr.left+hr.width/2,y:hr.top+hr.height/2,h:hr.height}, hero:p?{x:cr.left+p.x,y:cr.top+p.y}:null, walking:!!(c&&c.walking), sel:!!window.__rv.selectedCharacter(), walk, day:S.day, pots:((S.firstPlay.beansprout||{}).pots||[]).filter(b=>b&&(b.slotId||b.at)).length }; })()`);
  const over = (x, y) => J(`(()=>{ const e=document.elementFromPoint(${x},${y}); return e?(e.tagName+'#'+e.id+'.'+String(e.className).slice(0,30)):null; })()`);
  /* 사람처럼 — 대사는 상자를 눌러 넘기고 안내판은 [알겠어요] */
  const calm = async () => { for (let i = 0; i < 90; i++) { const s = await st(); if (!s.talk && !s.guide) return s; const r = await J(`(()=>{ const e=document.querySelector('${s.guide ? '#guideClose' : '#dlgBox'}').getBoundingClientRect(); return {x:e.left+e.width/2,y:e.top+e.height/2}; })()`); await tap(r.x, r.y, 260); } return st(); };
  await page.goto(`${BASE}/data/balance/homes.json`); await page.eval(`localStorage.clear()`, false); await page.goto(`${BASE}/game.html`);
  await page.waitFor('window.__byeotBooted === true && !!window.__rv', 240000, 200); await sleep(3500);
  let s = null; const path = [];
  for (let i = 0; i < 16; i++) { s = await calm(); if (s.on && /내 캐릭터를 눌러/.test(s.say)) break; if (s.on && s.t) { path.push(s.tid); await tap(s.t.x, s.t.y, 1500); } else await sleep(900); }
  console.log('  손가락 따라온 길', path.join(' → '), '· 놓인 시루', s.pots);
  if (!ok(s.on && /내 캐릭터를 눌러/.test(s.say), '① 시루를 놓으면 캐릭터 손가락이 선다', { say: s.say, day: s.day })) { await page.close(); continue; }
  await sleep(1500); s = await st(); if (OUT) await page.shot(`${OUT}/${F}_1_hero.png`);
  const gap = Math.hypot(s.hand.x - s.hero.x, s.hand.y - s.hero.y); ok(gap < 110 && Math.abs(s.hand.x - s.hero.x) < 45, '① 손 그림이 캐릭터 곁에 있다', { 손: [s.hand.x, s.hand.y].map(Math.round), 몸: [s.hero.x, s.hero.y].map(Math.round), 거리: Math.round(gap), 꼴: s.cls });
  /* 손 그림이 짚는 쪽으로 — 손과 몸 사이를 나눠 눌러 어디서부터 골라지나(고르면 멈춘다) · 사람은 보통 몸이나 손끝을 누른다 */
  const tries = []; for (const [name, a] of [['몸', 1], ['손끝(몸 쪽으로 반)', 0.5], ['손 그림', 0]]) { const n = await st(); if (n.sel) break; const x = n.hand.x + (n.hero.x - n.hand.x) * a, y = n.hand.y + (n.hero.y - n.hand.y) * a, o = await over(x, y); await tap(x, y); const m = await calm(); tries.push([name, Math.round(x), Math.round(y), o, m.sel ? '골라짐' : '안 골라짐']); }
  s = await st(); ok(s.sel && tries.length === 1, '② 캐릭터를 한 번 누르면 골라진다', tries); if (!s.sel) { if (OUT) await page.shot(`${OUT}/${F}_2_notsel.png`); await page.close(); continue; }
  await sleep(900); s = await st(); ok(s.on && /눌러 걸어가 보세요/.test(s.say), '③ 고르면 바닥 손가락으로 바뀐다', s.say); if (OUT) await page.shot(`${OUT}/${F}_3_floor.png`);
  /* 바닥 손가락은 👇 바로 밑을 짚는다 */
  const from = s.hero; await tap(s.hand.x, s.hand.y + s.hand.h * 0.9, 300); let went = false, far = 0; for (let i = 0; i < 30; i++) { const n = await st(); if (n.walking) went = true; if (n.hero) far = Math.max(far, Math.hypot(n.hero.x - from.x, n.hero.y - from.y)); if (went && !n.walking) break; await sleep(200); }
  await sleep(1500); s = await calm(); ok(went && far > 8, '③ 바닥을 누르면 걷는다', { 걸음: went, 움직인px: Math.round(far) }); ok(s.walk === true && !/캐릭터를 눌러|걸어가 보세요/.test(s.on ? s.say : ''), '③ 배움이 적히고 손가락이 다음으로 넘어간다', { walk: s.walk, 다음: s.on ? s.say : '(손가락 없음)' });
  if (OUT) await page.shot(`${OUT}/${F}_4_next.png`); await page.close(); }
ok(!exc.length, '예외 0', exc.slice(0, 3)); console.log(bad ? `probe_hero_finger: 빨강 ${bad}` : 'probe_hero_finger: 다 초록'); process.exit(bad ? 1 : 0);
