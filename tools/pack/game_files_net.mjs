/* ============================================================
   tools/pack/game_files_net.mjs — 게임을 실제로 켜서 받은 파일을 목록(game_files.py)과 맞댄다 ([빛식물] Asset · 2026-12-16 · 총괄 «친구 판»)
   ------------------------------------------------------------
   ★ 하는 일
     · 제 정적 서버(127.0.0.1 · 빈 포트)를 --root 폴더에 띄우고, 서버가 받은 요청을 «서버 쪽에서» 다 적는다(iframe · 동적 import 까지)
     · 헤드리스 크롬(새 프로필 · 그래픽카드 d3d11 · 소리 끔)으로 판을 하나씩 켠다
         play      play/index.html
         new       새 판(localStorage 빈 채로 game.html)
         banjiha   반지하 세이브(--save · 기본 docs/handoff/saves/_leaf_fullmoon.json)
         oneroom   반지하 세이브를 켜고 게임 함수 moveIntoOneroom 으로 옮긴 뒤 저장 → 다시 켬
         tworoom   반지하 세이브를 켜고 엔딩 날만 적어 moveIntoOwnedHome 으로 옮긴 뒤 저장 → 다시 켬
       (옮기는 손은 tools/leaf/_make_oneroom_save.mjs 와 같다 — 이사 자금만 채운다 · 값은 안 바꾼다)
     · 판마다 방이 선 뒤(window.__rv) 요청이 6초 멎을 때까지(최대 --idle-max 초) 기다린다
   ★ 판정
     · 빨강(끝 1): 받은 파일이 --list 목록에 없음 — 자(game_files.py)가 놓친 길이다
     · 빨강(끝 1): --pack 이면 404 가 하나라도(favicon.ico 는 브라우저가 저절로 묻는 것이라 따로 센다)
     · 노랑: 저장소 판에서 404(저장소에도 없는 파일 — 목록 탓이 아님)
     · 끝 3: 판이 안 섬(방이 안 섬 · 이사 실패 · 다시 켠 방이 다른 방)
   ★ 쓰기
     node tools/pack/game_files_net.mjs --list _out/friend_pack/game_files-<때>.json --out <결과.json>
     node tools/pack/game_files_net.mjs --root C:/Users/pc/byeot-friend-pack/<때> --pack --list <같은 목록> --out <결과.json>
       --scenarios play,new,banjiha,oneroom,tworoom   --save <반지하 세이브>   --idle-max 60
   ⚠ 크롬 잠금은 부르는 쪽이 잡는다(tools/pack/run_pack_check.sh 가 잡는다).
   ⚠ 크롬 프로필은 Temp 에 «새 이름»으로 만들고 지우지 않는다(파일 삭제 금지 · byeot-pack-prof-*).
============================================================ */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const arg = (k, d = null) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const flag = k => process.argv.includes('--' + k);
const ROOT = path.resolve(arg('root', REPO));
const LIST = arg('list');
const OUT = arg('out');
const PACK = flag('pack');
const SCEN = (arg('scenarios', 'play,new,banjiha,oneroom,tworoom')).split(',').filter(Boolean);
const SAVE_FILE = path.resolve(REPO, arg('save', 'docs/handoff/saves/_leaf_fullmoon.json'));
const IDLE_MAX = Number(arg('idle-max', 60)) * 1000;
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
if (!OUT) { console.error('⛔ --out <결과.json> 이 있어야 합니다'); process.exit(2); }
if (fs.existsSync(OUT)) { console.error('⛔ 이미 있습니다(새 이름으로):', OUT); process.exit(2); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const stamp = (() => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`; })();   // 현지 시각

/* ── 목록 ── */
let listed = null;
if (LIST) {
  const L = JSON.parse(fs.readFileSync(LIST, 'utf8'));
  listed = new Set(L.files.map(f => f.path));
}

/* ── 정적 서버: 받은 요청을 판 이름과 함께 적는다 ── */
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml',
  ico: 'image/x-icon', glb: 'model/gltf-binary', gltf: 'model/gltf+json', bin: 'application/octet-stream', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf',
  mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', m4a: 'audio/mp4', mp4: 'video/mp4', webm: 'video/webm', wasm: 'application/wasm', txt: 'text/plain; charset=utf-8' };
let scenNow = '(없음)', lastReq = Date.now();
const hits = [];   // {scen, path, status, bytes}
const server = http.createServer((req, res) => {
  lastReq = Date.now();
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { p = req.url; }
  let rel = path.posix.normalize(p).replace(/^\/+/, '');
  if (rel.startsWith('..')) { res.writeHead(403); res.end(); return; }
  let file = path.join(ROOT, rel);
  try { if (fs.statSync(file).isDirectory()) { rel = path.posix.join(rel, 'index.html'); file = path.join(ROOT, rel); } } catch { /* 없음 — 아래 404 */ }
  fs.readFile(file, (err, buf) => {
    if (err) { hits.push({ scen: scenNow, path: rel, status: 404, bytes: 0 }); res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('404'); return; }
    hits.push({ scen: scenNow, path: rel, status: 200, bytes: buf.length });
    res.writeHead(200, { 'Content-Type': MIME[rel.split('.').pop().toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(buf);
  });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const PORT = server.address().port, BASE = `http://127.0.0.1:${PORT}`;
console.log(`서버 ${BASE} · 뿌리 ${ROOT}${PACK ? ' (꾸러미)' : ''} · 판 ${SCEN.join(',')}`);

/* ── 크롬 한 판 ── */
async function openChrome(tag) {
  const prof = path.join(os.tmpdir(), `byeot-pack-prof-${tag}-${stamp}`);
  const dport = 9700 + Math.floor(Math.random() * 300);
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${dport}`, `--user-data-dir=${prof}`, '--use-gl=angle', '--use-angle=d3d11',
    '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--window-size=390,844',
    /* 프로필을 작게(지우지 않으므로) — 12-16 첫 판 12개가 970MB 였다 */
    '--disk-cache-size=1', '--media-cache-size=1', '--disable-gpu-shader-disk-cache', '--disable-component-update', '--disable-background-networking', '--disable-sync', 'about:blank'], { stdio: 'ignore' });
  let list = null;
  for (let i = 0; i < 80 && !list; i++) { try { list = await (await fetch(`http://127.0.0.1:${dport}/json/list`)).json(); } catch { await sleep(300); } }
  if (!list) throw new Error('크롬이 안 떴습니다');
  const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const P = new Map(); const errs = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) { const f = P.get(m.id); P.delete(m.id); if (f) f(m); return; }
    if (m.method === 'Runtime.exceptionThrown') errs.push(String(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 200));
  };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; P.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluate = async (expr, ms = 120000) => {
    const r = await Promise.race([send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }), sleep(ms).then(() => ({ result: { exceptionDetails: { text: '시간 넘김' } } }))]);
    const res = r.result || {};
    if (res.exceptionDetails) return { 탈: res.exceptionDetails.exception?.description || res.exceptionDetails.text };
    return res.result ? res.result.value : undefined;
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  const close = async () => { try { ws.send(JSON.stringify({ id: ++id, method: 'Browser.close' })); } catch { /* 닫힘 */ } await sleep(1500); try { proc.kill(); } catch { /* 끝남 */ } };
  return { send, evaluate, close, errs, prof };
}

async function waitReady(c, ms = 180000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const v = await c.evaluate('String(!!window.__rv && typeof window.__S === "function")', 5000);
    if (v === 'true') return true;
    await sleep(1000);
  }
  return false;
}
async function waitIdle(minQuiet = 6000) {
  const t0 = Date.now();
  while (Date.now() - t0 < IDLE_MAX) { if (Date.now() - lastReq > minQuiet) return true; await sleep(500); }
  return false;
}
async function closeTalk(c) {
  for (let i = 0; i < 30; i++) {
    const t = await c.evaluate(`(()=>{const s=document.getElementById('stage'); return String(!!(s&&s.classList.contains('talking')));})()`, 5000);
    if (t !== 'true') return;
    await c.evaluate(`(()=>{const b=document.getElementById('dlgBox'); if(b)b.click(); return 1;})()`, 5000); await sleep(400);
  }
}
const roomOf = c => c.evaluate('(()=>{try{return window.__S().home.room}catch(e){return "?"}})()', 10000);

const SAVE_TEXT = fs.existsSync(SAVE_FILE) ? fs.readFileSync(SAVE_FILE, 'utf8') : null;
const seed = text => `try{ if(!sessionStorage.__packSeeded){ localStorage.clear(); ${text ? `localStorage.setItem('byeot/save/1', ${JSON.stringify(text)});` : ''} sessionStorage.__packSeeded='1'; } }catch(e){}`;
const MOVE = {
  oneroom: `(async()=>{ const orm=await import('/src/game/oneroom.js'); const sv=await import('/src/game/save.js');
    const S=window.__S(), io=window.__io;
    if (S.tutorial && Number.isFinite(S.tutorial.cashWon)) S.tutorial.cashWon = Math.max(S.tutorial.cashWon, 6000000);
    orm.moveIntoOneroom(S, io, { carry: [] });
    const r=sv.saveTo(localStorage, sv.SAVE_KEY, S); return { 방:S.home.room, 저장:!!r.ok }; })()`,
  tworoom: `(async()=>{ const orm=await import('/src/game/oneroom.js'); const sv=await import('/src/game/save.js');
    const S=window.__S(), io=window.__io; const st=orm.storyOf(S);
    st.ending = Object.assign({}, st.ending || {}, { doneOnDay: S.day });
    orm.moveIntoOwnedHome(S, io, {});
    const r=sv.saveTo(localStorage, sv.SAVE_KEY, S); return { 방:S.home.room, 저장:!!r.ok }; })()`,
};

const result = { tool: 'tools/pack/game_files_net.mjs', made: new Date().toISOString(), root: ROOT, pack: PACK, list: LIST, scenarios: {}, red: [], yellow: [] };
let fail3 = false;
for (const sc of SCEN) {
  scenNow = sc; const t0 = Date.now();
  const c = await openChrome(sc);
  const info = { profile: c.prof };
  try {
    const needSave = ['banjiha', 'oneroom', 'tworoom'].includes(sc);
    if (needSave && !SAVE_TEXT) throw new Error('세이브 파일이 없습니다: ' + SAVE_FILE);
    if (sc !== 'play') await c.send('Page.addScriptToEvaluateOnNewDocument', { source: seed(needSave ? SAVE_TEXT : null) });
    await c.send('Page.navigate', { url: sc === 'play' ? `${BASE}/play/index.html` : `${BASE}/game.html` });
    if (sc === 'play') { await sleep(3000); await waitIdle(4000); }
    else {
      if (!(await waitReady(c))) throw new Error('방이 안 섰습니다(window.__rv)');
      await sleep(3000); await closeTalk(c); await waitIdle();
      info.room = await roomOf(c);
      if (MOVE[sc]) {
        const mv = await c.evaluate(MOVE[sc], 120000);
        info.move = mv;
        if (!mv || mv.탈 || mv.방 !== sc || !mv.저장) throw new Error('이사 실패: ' + JSON.stringify(mv).slice(0, 300));
        await c.send('Page.reload', {});
        await sleep(1500);
        if (!(await waitReady(c))) throw new Error('다시 켠 방이 안 섰습니다');
        await sleep(3000); await closeTalk(c); await waitIdle();
        info.room = await roomOf(c);
        if (info.room !== sc) throw new Error(`다시 켠 방이 ${info.room} 입니다(${sc} 이어야)`);
      }
    }
    info.ok = true;
  } catch (e) { info.ok = false; info.err = String(e && e.message || e); fail3 = true; }
  info.secs = Math.round((Date.now() - t0) / 1000);
  info.jsErrors = c.errs.slice(0, 8);
  await c.close();
  const mine = hits.filter(h => h.scen === sc);
  info.requests = mine.length; info.files = new Set(mine.map(h => h.path)).size;
  info.bytes = [...new Map(mine.filter(h => h.status === 200).map(h => [h.path, h.bytes])).values()].reduce((a, b) => a + b, 0);
  result.scenarios[sc] = info;
  console.log(`[${sc}] ${info.ok ? '섬' : '⛔ ' + info.err} · 방 ${info.room || '-'} · 파일 ${info.files} · ${(info.bytes / 1e6).toFixed(1)}MB · ${info.secs}초`);
}
server.close();

/* ── 판정 ── */
const uniq = new Map();
for (const h of hits) { const k = h.path; if (!uniq.has(k)) uniq.set(k, { path: k, status: h.status, scens: new Set() }); const u = uniq.get(k); u.scens.add(h.scen); if (h.status === 404) u.status = 404; }
for (const u of uniq.values()) {
  const row = { path: u.path, status: u.status, scenarios: [...u.scens] };
  if (u.path === 'favicon.ico') { result.favicon = row; continue; }
  if (u.status === 404) { (PACK ? result.red : result.yellow).push({ ...row, why: PACK ? '꾸러미에서 404' : '저장소에도 없음(404)' }); continue; }
  if (listed && !listed.has(u.path)) result.red.push({ ...row, why: '받았는데 목록에 없음' });
}
result.received = [...uniq.values()].map(u => ({ path: u.path, status: u.status, scenarios: [...u.scens] }));
fs.writeFileSync(OUT, JSON.stringify(result, null, 1), { flag: 'wx' });
console.log(`받은 파일 ${uniq.size} · 빨강 ${result.red.length} · 노랑 ${result.yellow.length}${result.favicon ? ' · favicon ' + result.favicon.status : ''} → ${OUT}`);
for (const r of result.red.slice(0, 30)) console.log('  🔴', r.why, r.path, '·', r.scenarios.join(','));
for (const r of result.yellow.slice(0, 10)) console.log('  🟡', r.why, r.path, '·', r.scenarios.join(','));
process.exit(fail3 ? 3 : (result.red.length ? 1 : 0));
