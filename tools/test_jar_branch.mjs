/* ============================================================
   test_jar_branch.mjs — 병 · 흙 속 삽수에 «자른 그 잎»이 붙어 있나 (2026-12-30 · 총괄)
   ------------------------------------------------------------
   났던 일: 방이 삽수에게도 모주의 잎 표를 넘겼다. 그 표에서는 바로 그 잎이 «잘려 나간 잎(dropped)»이라 병에 잎 없는 막대가 섰다.
            씨앗도 판 씨앗(0)을 적어 딴 그루의 가지였고, 무늬 그림은 굴려서 모주 잎과 달랐다.
   크롬 없이 잰다 — 방이 쓰는 조립기(plant_assemble.js)를 노드에서 그대로 돌린다. 아무 파일도 안 쓴다.
     node tools/test_jar_branch.mjs            (고치기 전 판에서는 빨강이어야 한다)
============================================================ */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = (process.env.JAR_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')).replace(/\\/g, '/').replace(/\/$/, '') + '/';
const require = createRequire(import.meta.url);
let bad = 0; const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) bad++; };

/* ── ① 표 짓기 (순수 함수) ── */
const P = await import(pathToFileURL(ROOT + 'src/game/propagation.js').href);
const F = P.cutBranchLeafRows;
console.log('① 삽수에게 줄 잎 표');
ok(typeof F === 'function', 'propagation.cutBranchLeafRows 가 있다');
const row = (lb, keys, o = {}) => ({ leafBirth: lb, varie: false, matured: false, fade: 0, dropped: false, leafKeys: keys, ...o });
const cut = (o = {}) => ({ id: 'cut_01', motherPotId: 'pot_01', motherCuttingId: null, source: { nodeId: 'n0.1#3', leaves: 1, variegatedLeaves: 1 }, ...o });
const pot = (cuts) => ({ id: 'pot_01', cuts });
const rec = (o = {}) => ({ cuttingId: 'cut_01', nodeId: 'n0.1#3', leaves: 1, leafKeys: ['n0.1'], ...o });
const rows = [row(36, ['n0'], { matured: true }), row(136, ['n0.1'], { varie: true, matured: true, fade: .7, dropped: true }), row(256, ['n0.2'], { varie: true })];
if (typeof F === 'function') {
  const r = F(cut(), pot([rec()]), rows);
  ok(r && r.length === 3 && r[1].varie && r[1].matured && !r[1].dropped && r[1].fade === 0, '제 잎은 붙어 있고(모주에서 바래 떨어졌어도) 무늬 · 갈라짐은 모주 그대로');
  ok(r && r[0].dropped && r[2].dropped, '남의 잎은 다 떨어진 것으로 적힌다');
  ok(rows[1].dropped === true && rows[1].fade === .7, '모주의 표는 안 건드린다');
  ok(F(cut(), pot([rec({ leafKeys: undefined })]), rows, ids => ({ leafKeys: ids[0] === 'n0.1#3' ? ['n0.1'] : [] })) != null, '잎 열쇠가 없는 옛 기록은 마디로 되묻는다');
  ok(F(cut(), pot([rec({ nodeId: 'n0.2#1' })]), rows, () => null) === null, '딴 마디의 기록이면 안 쓴다');
  ok(F(cut(), null, rows) === null && F(cut(), { id: 'pot_02', cuts: [rec()] }, rows) === null, '모주를 팔았거나 딴 화분이면 null');
  ok(F(cut({ motherCuttingId: 'cut_00' }), pot([rec()]), rows) === null, '삽수에서 자른 삽수면 null');
  ok(F(cut({ source: { nodeId: 'n0.1#3', leaves: 1, variegatedLeaves: 0 } }), pot([rec()]), rows) === null, '무늬 수가 자를 때 기록과 다르면 null');
  ok(F(cut({ source: { nodeId: 'n0.1#3', leaves: 2, variegatedLeaves: 1 } }), pot([rec()]), rows) === null, '잎 수가 다르면 null');
  ok(F(cut(), pot([rec()]), null) === null && F(null, pot([rec()]), rows) === null, '모르면 null(안 던진다)');
  const tw = [row(136, ['n0.1:0', 'n0.1:1'], { varie: true })];
  ok(F(cut({ source: { nodeId: 'n0#3', leaves: 2, variegatedLeaves: 2 } }), pot([rec({ nodeId: 'n0#3', leafKeys: ['n0.1:0', 'n0.1:1'] })]), tw) != null, '쌍둥이 둘을 다 들고 왔으면 둘로 센다');
}

/* ── ② 조립기 — 브라우저 흉내는 파일 읽기만 ── */
const toFile = u => { u = String(u); if (u.startsWith('file:')) return fileURLToPath(u); if (/^blob:/.test(u)) return null; return path.join(ROOT, decodeURIComponent(u.replace(/^\.\//, ''))); };
const ab = b => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
globalThis.self = globalThis; globalThis.window = globalThis;
globalThis.fetch = async u => { try { const b = fs.readFileSync(toFile(u)); return { ok: true, status: 200, text: async () => b.toString('utf8'), json: async () => JSON.parse(b.toString('utf8')), arrayBuffer: async () => ab(b) }; } catch (e) { return { ok: false, status: 404, text: async () => '', json: async () => null }; } };
globalThis.XMLHttpRequest = class { constructor() { this.L = {}; } open(m, u) { this.u = u; } setRequestHeader() {} overrideMimeType() {} addEventListener(k, f) { this.L[k] = f; } abort() {}
  send() { setTimeout(() => { try { const b = fs.readFileSync(toFile(this.u)); this.status = 200; this.response = this.responseType === 'arraybuffer' ? ab(b) : b.toString('utf8'); this.L.load && this.L.load.call(this, { target: this }); } catch (e) { this.L.error && this.L.error.call(this, e); } }, 0); } };
const el = () => { const L = {}; return { style: {}, width: 4, height: 4, addEventListener(k, f) { L[k] = f; }, removeEventListener() {}, set src(v) { setTimeout(() => L.load && L.load.call(this, {}), 0); }, getContext() { return null; }, appendChild() {} }; };
globalThis.document = { createElement: el, createElementNS: el, addEventListener() {}, body: el(), documentElement: el() };
globalThis.THREE = require(ROOT + 'vendor/three/three.min.js');
(0, eval)(fs.readFileSync(ROOT + 'vendor/three/GLTFLoader.js', 'utf8'));
const w0 = console.warn; console.warn = (...a) => { if (!/잎자루 색 추출|Couldn't load texture/.test(a.join(' '))) w0(...a); };
const M = await import(pathToFileURL(ROOT + 'src/render3d/plant_assemble.js').href);
const asm = await M.getPlantAssembler({});
const hash = g => { let h = 0, n = 0; g.updateMatrixWorld(true); g.traverse(o => { if (!o.isMesh) return; const a = o.geometry.attributes.position.array; n += a.length; for (let i = 0; i < a.length; i += 7) h = (Math.imul(h, 31) + Math.round(a[i] * 1e5)) | 0; }); return h + ':' + n; };
const state = g => [36, 136, 256, 376, 496].map((lb, i) => ({ leafBirth: lb, varie: i === 1 || i === 2, matured: (i === 0 && g >= 154) || (i === 1 && g >= 230) || (i === 2 && g >= 330), fade: 0, dropped: false }));
/* 자르기 문이 열리는 때 둘레의 날에, 잎이 달린 마디 모두 */
const names = []; for (const a of ['n0', 'n0.0', 'n0.1', 'n0.1.0', 'n0.1.1', 'n0.1.2', 'n0.2', 'n0.2.1']) for (let i = 0; i < 9; i++) names.push(a + '#' + i);
/* 무늬 그림은 늦게 온다 — 쓸 그림 둘을 먼저 받아 두고 «붙은 그림»만 센다(기다리는 중을 붙은 것으로 치지 않는다) */
const SK = ['leaf_mid_albo7', 'leaf_mat4'];
for (const g of [181, 330]) asm.branchOf({ nodeId: 'n0#0', growthDays: g, potD: .2, leafState: state(g), leafSkins: state(g).filter(r => r.varie).map(r => ({ leafBirth: r.leafBirth, mid: SK[0], mat: SK[1] })) });
for (let i = 0; i < 100 && asm.skinsPending(); i++) await new Promise(r => setTimeout(r, 50));
const worn = x => !!x && x.userData.varieLeafKeys.length > 0 && x.userData.varieLeafKeys.every(k => SK.includes(k));
let all = 0, right = 0, varOK = 0, varAll = 0, carOK = 0, carVar = 0, oneOK = 0, oneAll = 0; const miss = [];
const before = hash(asm.assemble({ growthDays: 274, seed: 92158, potD: .2, leafState: state(274) }));
for (const g of [181, 235, 274, 330]) for (const nd of names) {
  const live = state(g).map(r => ({ ...r }));
  const probe = asm.branchOf({ nodeId: nd, growthDays: g, potD: .2, leafState: live });
  const node = probe && probe.userData.node; if (!node || !node.leaves) continue;
  all++;
  /* 게임이 넘기는 꼴 그대로 — 모주 장부 → 표 → 가지 */
  const lr = live.map(r => ({ ...r, leafKeys: node.leafBirths.flatMap((b, i) => b === r.leafBirth ? [node.leafKeys[i]] : []) }));
  const vs = node.leafBirths.slice().sort((a, b) => a - b).map(b => live.find(r => r.leafBirth === b)).filter(Boolean).map(r => r.varie);
  const c = { id: 'cut_01', motherPotId: 'pot_01', source: { nodeId: nd, leaves: node.leaves, variegatedLeaves: vs.filter(Boolean).length } };
  const t = typeof F === 'function' ? F(c, { id: 'pot_01', cuts: [{ cuttingId: 'cut_01', nodeId: nd, leafKeys: node.leafKeys }] }, lr)
                                    : live.map(r => node.leafBirths.includes(r.leafBirth) ? { ...r, dropped: true } : r);          // 고치기 전 게임이 넘기던 표
  const skins = live.filter(r => r.varie).map(r => ({ leafBirth: r.leafBirth, mid: 'leaf_mid_albo7', mat: 'leaf_mat4' }));
  const b = asm.branchOf({ nodeId: nd, growthDays: g, potD: .2, leafState: t, leafSkins: skins });
  if (b && b.userData.leafCount === node.leaves) right++; else if (miss.length < 5) miss.push(`g${g} ${nd} 잎 ${node.leaves} → ${b ? b.userData.leafCount : 'null'}`);
  /* 모주를 판 판 — 표 없이 삽수 장부로 */
  const car = asm.branchOf({ nodeId: nd, growthDays: g, potD: .2, leafState: null, carried: vs.map(v => ({ varie: v, midSkin: v ? 'leaf_mid_albo7' : null })) });
  if (car && car.userData.leafCount === node.leaves) carOK++;
  if (vs.some(Boolean)) { varAll++; if (worn(b)) varOK++; if (worn(car)) carVar++; }
  /* 먼저 잘려 나간 남의 잎은 안 붙는다 */
  if (node.leaves > 1 && new Set(node.leafBirths).size === node.leaves) { oneAll++; const keep = node.leafBirths[0]; const o = asm.branchOf({ nodeId: nd, growthDays: g, potD: .2, leafState: live.map(r => ({ ...r, dropped: r.leafBirth !== keep })) }); if (o && o.userData.leafCount === 1) oneOK++; }
}
console.log('② 가지 떼기');
ok(all >= 40, `잎이 달린 마디 ${all}(날 넷)`);
ok(right === all, `자른 잎이 그대로 붙어 있다 ${right}/${all}${miss.length ? ' — ' + miss.join(' · ') : ''}`);
ok(varAll > 0 && varOK === varAll, `무늬 잎을 들고 온 가지에는 «넘긴 그 그림»이 붙는다 ${varOK}/${varAll}`);
ok(carOK === all && carVar === varAll, `모주가 없어도 삽수 장부로 잎 ${carOK}/${all} · 무늬 ${carVar}/${varAll}`);
ok(oneAll > 0 && oneOK === oneAll, `표에서 떨어진 잎은 안 붙는다 ${oneOK}/${oneAll}`);
ok(hash(asm.assemble({ growthDays: 274, seed: 92158, potD: .2, leafState: state(274) })) === before, '가지를 떼고 나서도 모주 꼴은 그대로');
ok(asm.branchOf({ nodeId: 'n9#9', growthDays: 274, carried: [{ varie: true }] }) === null, '모르는 마디는 null');
ok((asm.branchOf({ nodeId: 'n0.1#1', growthDays: 274, carried: [{}, {}, {}, {}, {}, {}, {}] }) || { userData: {} }).userData.leafCount >= 1, '장부의 잎 수가 안 맞으면 장부를 안 쓰고도 선다');

/* ── ③ 이어 붙인 자리 ── */
console.log('③ 게임이 넘기는 자리');
const H = fs.readFileSync(ROOT + 'game.html', 'utf8'), V = fs.readFileSync(ROOT + 'src/game/room_view.js', 'utf8');
const spec = H.slice(H.indexOf("kind: c.container === 'jar' ? 'cutjar'"), H.indexOf('want.add(c.id)', H.indexOf("kind: c.container === 'jar' ? 'cutjar'")));
ok(/leafState: cutRows/.test(spec) && /branchSkins: cutRows/.test(spec) && /const cutRows = cutBranchLeafRows\(c, p,/.test(H) && !/leafState: leafStateForRoom/.test(spec), '삽수 명세가 모주의 «잘린 잎» 표를 안 쓴다');
ok(!/momSeed = \(S\.sim/.test(H), '자를 때 판 씨앗을 모주 씨앗으로 적지 않는다');
/* 씨앗 고르기 — 그 자리의 글을 떼어 그대로 돌린다 */
const mi = spec.indexOf('motherSeed: (() => {'), me = spec.indexOf('})(),', mi);
let seedOf = null; try { seedOf = mi > 0 && me > mi ? new Function('S', 'c', 'return ' + spec.slice(mi + 'motherSeed: '.length, me + 4)) : null; } catch { seedOf = null; }
const cs = seed => ({ id: 'cut_02', motherPotId: 'pot_02', source: { motherSeed: seed } }), p2 = (seed, cid) => ({ pots: [{ id: 'pot_02', growthSeed: seed, cuts: cid ? [{ cuttingId: cid }] : [] }] });
ok(!!seedOf && seedOf(p2(777, 'cut_02'), cs(0)) === 777 && seedOf(p2(777, 'cut_02'), cs(null)) === 777, '옛 세이브의 씨앗 0 은 자른 기록이 있는 화분의 씨앗으로 읽는다');
ok(!!seedOf && seedOf(p2(555, null), cs(777)) === 777 && seedOf(p2(555, null), cs(0)) === null && seedOf({ pots: [] }, cs(777)) === 777, '화분을 팔고 새로 심어 이름이 같아져도 딴 그루의 씨앗을 안 쓴다');
ok(!!seedOf && seedOf({ pots: [{ id: 'pot_02', growthSeed: null, cuts: [{ cuttingId: 'cut_02' }] }] }, cs(0)) === null, '선물로 온 첫 그루는 기본 그루(null)');
ok(/import \{[^}]*\bcutBranchLeafRows\b[^}]*\} from '\.\/src\/game\/propagation\.js'/.test(H), 'game.html 이 cutBranchLeafRows 를 들여온다');
ok(/const momRows = \(\(\) => \{ try \{ return io\.growth\.leafState\(\);/.test(H) && /const momSkins = \(\(\) => \{ try \{ return potLeafSkinsOf\(S, p\)/.test(H), '모주의 잎 줄 · 그림표를 정본에서 읽는다');
ok(/if \(kindR !== 'monstera' && !youngVarie && !branchVarie\) continue;/.test(V) && /\$\{skinTableKey\(s\.branchSkins\)\}/.test(V), '늦은 무늬 그림 · 바뀐 그림표에 병도 다시 짓는다');
const br = V.slice(V.indexOf('async function addRealBranch'), V.indexOf('function addCutRoots'));
ok(/leafSkins: spec\.leafState/.test(br) && /carried:/.test(br) && /skinsPending/.test(br), '방이 그림표 · 장부를 넘기고 늦은 그림을 기다린다');
console.log(bad ? `\n빨강 ${bad}` : '\n초록'); process.exit(bad ? 1 : 0);
