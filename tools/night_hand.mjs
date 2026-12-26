/* tools/night_hand.mjs — 여러 날을 걷는 자들이 함께 쓰는 «밤 물음 손» (core 12-27 f5 · 총괄)
   ------------------------------------------------------------------
   까닭: 12-26 n1 부터 [다음 날]을 누른 밤에 몬이가 물을 때가 있다(#nightPanel · 한 판에 많아야 셋 · 반지하만). 답할 때까지 하루가 안 간다(게임은 맞다).
         이 창을 모르는 자는 그 밤에 멎고도 «예외 0 · 초록»을 냈다. 그래서 답하고, 정말 그날까지 걸었는지도 같이 본다.
   하는 일  ① 물음이 뜨면 사람처럼 읽을 틈(0.9초)을 두고 «첫 단추»를 누른다(probe_force5 와 같은 손)
            ② 답한 횟수와 걸은 날을 끝에 찍는다
            ③ 가려던 날(until)까지 못 갔거나 물음이 떠 있는 채로 끝나면 빨강 — 자가 process.exit(0) 을 불러도 exit=1 이다
   쓰는 법  launch 바로 뒤 · goto 앞에 한 줄:  await nightHand(page, { until: 26 });
            날이 아니라 사건까지 걷는 자는 돌려받은 손으로 닫기 전에 한 줄:  night.reach(!!도착, '선물 몬스테라가 올 때까지');
            둘 다 안 주면 «뜬 채로 끝났나»만 본다(닿을 곳을 이미 제 단언으로 세는 자 · 저장을 여러 번 갈아 켜는 자).
            watch: true 면 누르지 않고 적기만 한다(이 자가 밤 물음을 만나는지 알아볼 때)
   ⚠ 날은 화면이 다시 켜져도 이어 센다(노드 쪽에 적는다). 저장을 갈아 켜면 가장 늦은 날이 남는다. */
const TAG = '[밤 손]';
const SRC = watch => `(()=>{ if (window.top !== window || window.__nightHandOn) return; window.__nightHandOn = true; let day = null, up = 0, told = '';
  const say = (...a) => console.debug('${TAG}', ...a);
  setInterval(() => { try {
    const S = window.__S && window.__S(); if (S && S.day !== day) { day = S.day; say('day', day); }
    const p = document.getElementById('nightPanel'), on = !!(p && p.classList.contains('on') && p.classList.contains('ask'));
    if (!on) { if (told) { say('shut', day, told); told = ''; } up = 0; return; }
    const key = ((window.__byeotNight && window.__byeotNight()) || {}).now || '?';
    if (!told) { told = key; up = performance.now(); say('ask', day, key); }
    if (${watch ? 'true' : 'false'} || performance.now() - up < 900) return;
    document.getElementById('nightA').click(); if (!p.classList.contains('on')) { told = ''; say('answer', day, key); }
  } catch (e) { say('tal', String(e && e.message)); } }, 150); })();`;
export async function nightHand(page, { until = null, watch = false } = {}) {
  const r = { answered: [], asked: [], first: null, far: null, open: false, tal: null, judged: false, bad: 0, miss: [] };
  r.reach = (ok, ko) => { if (!ok) r.miss.push(ko); return ok; };
  page.on((method, p) => {
    if (method !== 'Runtime.consoleAPICalled' || !p || p.type !== 'debug' || !p.args || !p.args[0] || p.args[0].value !== TAG) return;
    const [, what, a, b] = p.args.map(x => x.value);
    if (what === 'day') { if (r.first == null) r.first = a; r.far = Math.max(r.far ?? a, a); r.open = false; }
    else if (what === 'ask') { r.open = true; r.asked.push(`${b} Day ${a}`); }
    else if (what === 'answer') { r.open = false; r.answered.push(`${b} Day ${a}`); }
    else if (what === 'shut') { r.open = false; r.answered.push(`${b} Day ${a} — 자의 손이 닫음`); }   /* 뜬 창의 첫 단추를 스스로 누르는 자 */
    else if (what === 'tal') r.tal = a;
  });
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: SRC(watch) });
  const judge = () => { if (r.judged) return r; r.judged = true;
    const why = [];
    if (r.far == null) why.push('날을 한 번도 못 읽었다');
    else if (until != null && r.far < until) why.push(`가려던 Day ${until} 까지 못 갔다(Day ${r.far} 에서 멈춤)`);
    for (const m of r.miss) why.push(`${m} 못 갔다(Day ${r.far} 에서 끝남)`);
    if (r.open) why.push('밤 물음이 떠 있는 채로 끝났다'); if (r.tal) why.push('손의 탈 — ' + r.tal);
    console.log(`\n밤 물음 — ${watch ? `(보기만) 뜬 횟수 ${r.asked.length}` : `답한 횟수 ${r.answered.length}`}${(watch ? r.asked : r.answered).length ? ` (${(watch ? r.asked : r.answered).join(' · ')})` : ''} · 걸은 날 Day ${r.first} → ${r.far}${until != null ? ` · 가려던 날 ${until}` : ''}`);
    if (why.length && !watch) { r.bad = 1; console.log('FAIL  밤 손 — ' + why.join(' · ')); }
    return r; };
  /* 닫기 직전에 날과 창을 한 번 직접 읽는다 — 0.15초 엿보기가 마지막 날을 놓치면 다 걷고도 빨강이 된다(12-27 leafwait Day 8) */
  const close = page.close.bind(page); page.close = async (...a) => {
    if (!r.judged) try { const [d, ask] = JSON.parse(await page.eval(`(()=>{ const p=document.getElementById('nightPanel'); return JSON.stringify([window.__S ? window.__S().day : null, !!(p && p.classList.contains('on') && p.classList.contains('ask'))]); })()`));
      if (Number.isFinite(d)) { if (r.first == null) r.first = d; r.far = Math.max(r.far ?? d, d); } r.open = ask; } catch { }   /* 못 읽으면 엿본 것 그대로 */
    judge(); return close(...a); };
  process.on('exit', code => { judge(); if (r.bad && !code) process.exitCode = 1; });   /* close 를 안 부르고 끝나도 · process.exit(0) 이어도 */
  r.end = judge; return r;
}
