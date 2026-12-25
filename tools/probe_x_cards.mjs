/* probe_x_cards.mjs — Char 12-25 x3 · 새 사건 카드 열한 장을 360×800 에서 눌러 보고 찍는다
   카드를 세우는 길: 세이브의 bjEvents.card 에 오늘 카드를 적고 «다시 켠다»(게임의 §bjCardBack 그대로 · 게임에 손잡이를 안 낸다)
   PART=a(열한 장 첫 단추) | b(둘째 단추 다섯 · 끈 판 · 고른 뒤 다시 켜기) · BYEOT_URL · OUT · TOOLS · W · H */
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const { launch, sleep } = await import(process.env.TOOLS ? pathToFileURL(process.env.TOOLS + '/test_cdp.mjs').href : './test_cdp.mjs');
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9395', OUT = process.env.OUT || null, PART = process.env.PART || 'a';
const W = Number(process.env.W || 360), H = Number(process.env.H || 800), T0 = Date.now();
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/pace/normal_d25_390.json';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0, n = 0; const ok = (c, m, d) => { n++; if (!c) bad++; console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d === undefined ? '' : '  → ' + (typeof d === 'string' ? d : JSON.stringify(d))}`); return c; };
const exc = [];
const page = await launch({ width: W, height: H, dpr: 2 });
page.on((m, p) => { if (m === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0]); });
await page.send('Runtime.enable'); await page.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
const J = async js => { const r = JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify((await (${js})) ?? null); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 60000)); if (r && r.탈) { bad++; console.log('FAIL  자의 탈', r.탈, js.slice(0, 90)); } return r; };
const shot = async k => { if (OUT) await page.shot(`${OUT}/${W}_${k}.png`); };
const tap = async sel => { const c = await J(`(()=>{ const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; const r=e.getBoundingClientRect(); return r.width>0 ? { x:Math.round(r.left+r.width/2), y:Math.round(r.top+r.height/2) } : null; })()`); if (!c) return false;
  await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [c] }); await sleep(50); await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); return true; };
const boot = async (q = '') => { await page.goto(`${BASE}/game.html${q}`); await page.waitFor('window.__byeotBooted === true && !!window.__bootInfo && window.__bootInfo().settled === true', 90000, 200); };
const seed = async key => {
  const o = JSON.parse(fs.readFileSync(SAVE, 'utf8')), S = o.state, B = S.tutorial.bjEvents, d = S.day;
  if (key) { B.card = { key, day: d }; B.seen[key] = d; delete B.choice[key]; }
  const before = (k, back) => { B.seen[k] = d - back; B.choice[k] = 0; };
  if (key === 'photo2') before('photo1', 11);
  if (key === 'snail2') before('snail1', 8);
  if (key === 'trygreen2') { before('trygreen', 3); S.dogam['bean:green_bitter'] = { d: d - 1, pot: 'crop_01_01', who: null, n: 1, nw: 1 }; }
  if (key === 'catgift') { B.seen.cat3 = d - 6; B.choice.cat3 = 0; }
  o.savedAtMs = Date.now(); o.savedAt = new Date(o.savedAtMs).toISOString();
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(async()=>{ await new Promise(r=>{ const q=indexedDB.deleteDatabase('byeot'); q.onsuccess=q.onerror=q.onblocked=()=>r(1); }); localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(JSON.stringify(o))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, true);
};
const up = async (ms = 9000) => { for (const t = Date.now(); Date.now() - t < ms;) { if (await J(`document.getElementById('evPanel').classList.contains('on')`) === true) return true;
  await J(`(()=>{ if (document.getElementById('stage').classList.contains('talking')) { document.getElementById('dlgSkip').click(); } for (const id of ['guideClose','monthGo','mealGo','coachClose']) { const g=document.getElementById(id); if(g && g.offsetParent) g.click(); } return 1; })()`); await sleep(250); } return false; };
const look = () => J(`(()=>{ const V={w:innerWidth,h:innerHeight}, card=document.querySelector('#evPanel .popcard'), t=document.getElementById('evText'), R=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round);};
  const rg=document.createRange(); rg.selectNodeContents(t); const L=[...rg.getClientRects()].filter(r=>r.width>1), tops=[...new Set(L.map(r=>Math.round(r.top)))];
  const bs=['evA','evB'].map(i=>document.getElementById(i)).filter(b=>getComputedStyle(b).display!=='none').map(b=>{ const r=R(b), h=document.elementFromPoint((r[0]+r[2])/2,(r[1]+r[3])/2); const q=document.createRange(); q.selectNodeContents(b); const l=new Set([...q.getClientRects()].filter(x=>x.width>1).map(x=>Math.round(x.top))).size; return { t:b.textContent, r, 줄:l, 넘침:b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1, 눌림:h===b||b.contains(h) }; });
  const cap=[...document.querySelectorAll('#evFace figcaption')].map(e=>e.textContent), im=[...document.querySelectorAll('#evFace img')].map(i=>({ s:(i.getAttribute('src')||'').split('/').pop(), ok:i.complete&&i.naturalWidth>0, r:R(i) })), c=R(card);
  return { shown:window.__byeotEvCard().shown, t:t.innerText, 줄:tops.length, 글줄:t.innerText.split('\\n').length, 폭:Math.round(Math.max(...L.map(r=>r.width))), 글넘침:t.scrollWidth>t.clientWidth+1, 카드:c, 화면안:c[0]>=0&&c[1]>=0&&c[2]<=V.w&&c[3]<=V.h, 구름:card.scrollHeight>card.clientHeight+1, bs, im, cap }; })()`);
const cam = () => J(`(async()=>{ const c=window.__rv.camera(), s=window.__v2.cam.stats(); return { dist:+c.dist.toFixed(2), t:[c.target.x,c.target.y,c.target.z].map(v=>+v.toFixed(2)), own:s.own, tw:!!window.__rv.camBusy().tween, 남음:window.__rv.camBusy().tweenLeftMs, 틀:await new Promise(r=>{ let n=0; const t=performance.now(), f=()=>{ n++; if (performance.now()-t<200) requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(()=>r(n),260); }) }; })()`);
const TWO = ['photo1', 'trygreen', 'rain1', 'snail1', 'coldwind'];
const ALL = ['photo1', 'photo2', 'trygreen', 'trygreen2', 'rain1', 'snail1', 'snail2', 'twin', 'catgift', 'coldwind', 'firstlight'];
const ART = { chuseok: 1, grandma: 1, photo2: 2, trygreen: 1, trygreen2: 1, twin: 1, coldwind: 1 }, EMOTE = { 'photo2': 'cheer', 'snail1:a': 'wave' };
async function one(key, k) {
  const old = !ALL.includes(key), two = TWO.includes(key) || ['cat1', 'cat2', 'parcel', 'truck', 'kids1', 'chuseok'].includes(key),   /* 있던 카드도 ONLY 로 볼 수 있다(글 · 넘침 · 대사) */
    at = two ? `${key}:${k ? 'b' : 'a'}` : key, sid = 'ev' + key[0].toUpperCase() + key.slice(1) + (two ? (k ? 'B' : 'A') : '');
  await seed(key); await boot(); const on = await up(); await sleep(350);
  if (!ok(on, `${at} — 다시 켠 판에 카드가 선다`)) { console.log(await J(`({ ev:window.__byeotEvCard(), pop:[...document.querySelectorAll('.pop.on')].map(p=>p.id), talk:document.getElementById('stage').className })`)); await shot(`${key}_안섬`); return; }
  const c = await look(), want = await J(`import('./src/game/dialogue.js').then(m=>({ c:m.EVENT_CARDS[${JSON.stringify(key)}], L:(m.SCRIPTS[${JSON.stringify(sid)}]||[]).map(l=>l.text) }))`);
  if (!k) await shot(`${key}_카드`);
  ok(c.shown === key && c.t === want.c.text && c.bs.length === (two ? 2 : 1) && c.bs[0].t === want.c.a && (!two || c.bs[1].t === want.c.b), `${at} — 글 · 단추 ${two ? 2 : 1}`, c.bs.map(b => b.t));
  ok(c.화면안 && !c.구름 && !c.글넘침 && c.줄 === c.글줄 && c.bs.every(b => !b.넘침 && b.눌림 && b.줄 === 1), `${at} — 넘침 · 가림 없음`, { 폭: c.폭, 줄: `${c.줄}/${c.글줄}`, 카드: c.카드, 단추줄: c.bs.map(b => b.줄) });
  ok(c.im.length === (ART[key] || 0) && c.im.every(i => i.ok), `${at} — 그림`, [...c.im.map(i => i.s), ...c.cap]);
  const c0 = await cam(); await tap(k ? '#evB' : '#evA'); await sleep(1700);
  const a = await J(`({ on:document.getElementById('evPanel').classList.contains('on'), talk:document.getElementById('stage').classList.contains('talking'), t:document.getElementById('dlgText').textContent, art:window.__sceneArt(), ch:window.__byeotEvCard().state })`); let c1 = await cam(); for (let i = 0; i < 12 && c1.tw; i++) { await sleep(150); c1 = await cam(); }
  await shot(`${key}_뒤${two ? (k ? 'b' : 'a') : ''}`);
  ok(!a.on && a.talk && a.t === want.L[0] && a.ch.card === null && a.ch.choice[key] === (k ? 1 : 0), `${at} — 고르면 닫히고 제 대사가 선다`, a.t);
  if (at === 'photo1:a') ok(a.art.on && /ev_leaf_stage_young/.test(a.art.src || ''), `${at} — 찍은 사진이 뜬다`, a.art);
  else if (!old) ok(c1.own === 'talk' && c1.dist < c0.dist * 0.8, `${at} — 카메라가 다가간다`, { 앞: c0, 뒤: c1 });
  for (let i = 0; i < 12 && await J(`document.getElementById('stage').classList.contains('talking')`) === true; i++) { await tap('#dlgBox'); await sleep(260); }
  await sleep(500); let c2 = await cam(); for (let i = 0; i < 12 && (c2.own || c2.tw); i++) { await sleep(200); c2 = await cam(); }
  ok(c2.own === null && Math.abs(c2.dist - c0.dist) < 0.03 && c2.t.every((v, i) => Math.abs(v - c0.t[i]) < 0.03), `${at} — 대사가 닫히면 카메라가 제자리`, c2);
  if (EMOTE[at]) { let g = null; for (let i = 0; i < 24 && !g; i++) { await sleep(300); g = await J(`(window.__stageLog||[]).find(x=>/^emote:/.test(x.kind))||null`); } ok(g && g.kind === 'emote:' + EMOTE[at] && g.ok, `${at} — 몸짓`, g); }
}
try {
  if (PART === 'c') {   /* 손 안 댄 Day 25 판에서 진짜 [다음 날] — 새 카드가 저절로 서는지 */
    await seed(null); await boot(); await up(2500); let hit = null; const days = [];
    for (let i = 0; i < 6 && !hit; i++) {
      await tap('#next'); await sleep(900); for (let k = 0; k < 3; k++) { await J(`(()=>{ for (const id of ['mealGo','monthGo']) { const g=document.getElementById(id); if (g && g.offsetParent) g.click(); } return 1; })()`); await sleep(500); }
      const on = await up(12000), e = await J(`({ d:window.__S().day, k:window.__byeotEvCard().shown })`); days.push(e);
      if (on && ALL.includes(e.k)) hit = e; else if (on) { await tap('#evA'); await sleep(900); await up(1500); }
    }
    ok(!!hit, '진짜 [다음 날]로 새 카드가 선다', days);
    if (hit) { await sleep(300); await shot('다음날_카드'); await tap('#evA'); await sleep(1500); ok(await J(`document.getElementById('stage').classList.contains('talking') && window.__S().tutorial.bjEvents.choice[${JSON.stringify(hit.k)}] === 0`) === true, '그 카드를 고르면 뒤 대사가 선다', await J(`document.getElementById('dlgText').textContent`));
      for (let i = 0; i < 12 && await J(`document.getElementById('stage').classList.contains('talking')`) === true; i++) { await tap('#dlgBox'); await sleep(300); }
      await sleep(900); await tap('#next'); let d2 = null;
      for (let i = 0; i < 30 && !(d2 && d2.d === hit.d + 1); i++) { await sleep(400); d2 = await J(`(()=>{ for (const id of ['mealGo','monthGo']) { const g=document.getElementById(id); if (g && g.offsetParent) g.click(); } return { d:window.__S().day }; })()`); }
      await up(3000); await sleep(600);
      const want = await J(`import('./src/game/diary.js').then(m=>{ const S=window.__S(), L=(S.diary||[]).filter(e=>e.d===${hit.d}); return { 줄:L.map(e=>e.k), 글:L.map(e=>m.diaryTextOf(e)), 막대:document.getElementById('lastDiary').innerText.trim(), 날:S.day }; })`);
      await shot('이튿날_일기'); ok(want.날 === hit.d + 1 && want.줄.length > 0 && want.줄.every(k => String(k).startsWith('ev:' + hit.k) || !/^(one|quiet|busy|harvest|sky):|^sell_crop$/.test(k)) && want.글.every(g => g && want.막대.includes(g.slice(0, 8))), '이튿날 일기 — 사건 줄이 서거나 처음 · 관찰 줄에 비켜섰다(되풀이 줄이 남으면 빨강 · diary §diaryEv2Line)', want); }
  } else if (PART === 'a') for (const k of (process.env.ONLY ? process.env.ONLY.split(',') : ALL)) await one(k, 0);
  else {
    for (const k of (process.env.ONLY ? process.env.ONLY.split(',') : TWO)) await one(k, 1);
    await boot('?r=1'); ok(await up(3500) === false, '고른 뒤 다시 켜면 그 카드는 또 안 선다', await J('window.__byeotEvCard()'));
    await seed('photo1'); await boot('?ev2=0'); ok(await up(3500) === false && await J('window.__byeotBooted') === true, '?ev2=0 이면 새 카드를 안 되살린다');
  }
} catch (e) { bad++; console.log('FAIL  탈', e.message); }
ok(exc.length === 0, '처리 안 된 예외 0', exc.slice(0, 3));
console.log(`${bad ? `probe_x_cards ${PART}: 빨강 ${bad}` : `probe_x_cards ${PART}: 다 통과`} · ${n}개 · ${((Date.now() - T0) / 1000).toFixed(0)}초`);
await page.close(); process.exit(bad ? 1 : 0);
