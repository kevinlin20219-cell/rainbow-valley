/* 彩虹谷 · 多材料制作：和阿栗一起烤面包、做蛋糕
 * 一张订单分几步（磨面 → 称料 → 揉面/打蛋 → 烘烤 → 装饰 → 打包/切蛋糕），每步有动画。
 * 每张订单只有两步动脑：最后一步是原来的数学玩法（称重打包 / 切蛋糕装盘），
 * 另一步在 磨面、称料、烘烤 里轮流换；其余几步只动手。出数和判对错在 craftrules.js。
 */
(function () {
  'use strict';
  const { h, sfx, bunny } = App;
  const { ITEMS, JOBS, RES } = V;
  const C = window.Craft;
  const icon = (k, px) => Art.item(k, px || 44);
  const pic = (k, px) => Art.pic(k, px || 44) || icon(k, px);

  const FLOW = { bread: ['mill', 'act', 'knead', 'bake'], cake: ['mill', 'weigh', 'whisk', 'bake', 'deco', 'act'] };
  const NAME = { mill: '磨面', weigh: '称料', knead: '揉面', whisk: '打蛋搅拌', bake: '烘烤', deco: '装饰', act: { bread: '称配料', cake: '切蛋糕装盘' } };
  const ICON = { mill: () => icon('wheat', 32), weigh: () => pic('flour', 32), knead: () => pic('hand', 32), whisk: () => icon('egg', 32), bake: () => '<span style="font-size:24px">🔥</span>', deco: () => icon('berry', 32), act: k => icon(k === 'bread' ? 'bread' : 'cake', 32) };
  const ROTATE = { cake: ['weigh', 'mill', 'bake'], bread: ['mill', 'bake'] };
  const FILL = { flour: '#fffaf0', butter: '#ffe9a8', sugar: '#ffffff' };
  const LID = { flour: '#ff8fab', butter: '#ffd166', sugar: '#7fd0f5' };
  let CR = null;

  /* ── 进到制作 ── */
  App.screens.craft = function (jobId) {
    const S = App.S, j = JOBS[jobId];
    S.clv = S.clv || { mill: 1, weigh: 1, bake: 1 };
    S.cpg = S.cpg || { mill: 0, weigh: 0, bake: 0 };
    S.ccount = S.ccount || 0;
    const rng = Logic.makeRng((S.seed * 31 + S.ccount * 977 + jobId.length * 13) >>> 0);
    const R = ROTATE[j.craft], m = R[S.ccount % R.length];
    const lv = k => k === m ? S.clv[k] : 1;
    CR = { job: jobId, kind: j.craft, flow: FLOW[j.craft], i: 0, math: m, fails: 0, hints: 0, solved: false, rng,
      o: { mill: C.mill(lv('mill'), rng), weigh: C.weigh(j.craft, lv('weigh'), rng), bake: C.bake(lv('bake'), rng) } };
    /* 面包：先定好“称配料”那一单；要称的是面粉，磨面就磨这么多，前后数字对得上 */
    if (CR.flow.indexOf('act') >= 0 && j.act === 'scale') {
      const gen = App.playOpt('scale').gen;
      const fl = o => o.flour || o.grams;   // 要磨的面粉（面粉和糖一起称时，只算面粉）
      const exact = lv('mill') <= 1;          // 磨面第 1 级：刚好磨完，不剩
      const perFor = g => {
        if (g < 300 || g > 1600) return 0;
        const ok = p => exact ? g % p === 0 && g / p >= 2 && g / p <= 4 : Math.ceil(g / p) >= 2 && Math.ceil(g / p) <= 4;
        return ok(CR.o.mill.per) ? CR.o.mill.per : [200, 250, 300, 350, 400, 150].find(ok) || 0;
      };
      let so = gen(rng);
      for (let t = 0; t < 200 && so.item === '面粉' && !perFor(fl(so)); t++) so = gen(rng);
      if (so.item === '面粉' && perFor(fl(so))) {
        const g = fl(so), per = perFor(g);
        CR.pre = so;
        CR.o.mill = Object.assign({}, CR.o.mill, { per, need: g, ans: Math.ceil(g / per) });
      } else if (so.item !== '面粉') CR.pre = so;   // 称的是别的配料：两步不挂钩，各算各的
    }
    render();
  };

  function render() {
    App.stage.innerHTML = '';
    App.music.tune('shop');
    const j = JOBS[CR.job], r = RES[j.res], st = CR.flow[CR.i], isMath = st === CR.math;
    const el = h('div', { class: 'screen cr' });
    el.innerHTML = kitchen(st !== 'mill' && st !== 'knead');
    const steps = h('div', { class: 'cr-steps' });
    CR.flow.forEach((k, i) => {
      if (i) steps.append(h('b'));
      steps.append(h('span', { class: (i < CR.i ? 'done' : i === CR.i ? 'on' : '') + (k === CR.math || k === 'act' ? ' m' : ''), title: k === 'act' ? NAME.act[CR.kind] : NAME[k], html: ICON[k](CR.kind) }));
    });
    el.append(h('div', { class: 'cr-hud' },
      h('button', { class: 'round', 'data-back': '1', onclick: () => (App.askLeave || (f => f()))(() => { CR = null; App.go('map'); }) }, '◂'),
      h('div', { class: 'cr-chip' }, h('div', { class: 'av', html: Art.res(j.res, 54) }), h('div', {}, ITEMS[j.out].n, h('small', {}, '和' + r.n + '一起做 · ' + NAME[st]))),
      h('div', { class: 'cr-tag ' + (isMath ? 'brain' : 'hand') }, isMath ? '💡 这一步动脑' : '✋ 这一步动手'),
      steps));
    const scene = h('div', { class: 'cr-scene' });
    el.append(scene);
    App.stage.append(el);
    const ctx = makeCtx(el, scene, isMath);
    STATION[st](ctx);
  }

  function kitchen(noShelf) {
    let s = '<div class="kit"></div><div class="krays"></div>' +
      '<div class="kwin"><div class="sun"></div><div class="cl" style="left:10px"></div><div class="cl" style="left:120px;top:70px;animation-delay:-9s"></div><div class="hill"></div></div><div class="sill"></div>' +
      '<div class="lamp" style="left:560px"></div><div class="glow" style="left:420px;top:60px;width:300px;height:220px"></div>' +
      '<div class="lamp" style="left:840px;height:50px"></div><div class="glow" style="left:730px;top:40px;width:240px;height:180px;animation-delay:-2s"></div>' +
      (noShelf ? '' : '<div class="shelf"><div class="jar" style="left:10px;--fill:#fffaf0;--lid:#ff8fab"></div><div class="jar" style="left:80px;--fill:#ffffff;--lid:#7fd0f5"></div><div class="jar" style="left:150px;--fill:#ffb3c7;--lid:#ffd166"></div><div class="jar" style="left:220px;--fill:#ffe9a8;--lid:#b983ff"></div></div>') +
      '<div class="counter"><div class="cTop"></div><div class="cEdge"></div><div class="cFront"><i style="left:60px"></i><i style="left:300px"></i><i style="left:540px"></i><i style="left:780px"></i></div></div><div class="motes">';
    for (let i = 0; i < 12; i++) s += '<i style="left:' + (60 + i * 77) + 'px;top:' + (240 + (i * 53) % 260) + 'px;animation-delay:-' + (i * 0.7).toFixed(1) + 's"></i>';
    return s + '</div><div class="light"></div><div class="vign"></div>';
  }

  /* 每一步都用的小工具：说话、按钮、团子、做对了 */
  function makeCtx(el, scene, isMath) {
    let goBtn = null, tipIdx = 0, sayEl = null, lastGood = null;
    const ctx = {
      el, scene, isMath, o: CR.o, kind: CR.kind,
      put(html, css, cls) { const d = h('div', { class: cls || '', style: css || '' }); d.innerHTML = html; scene.append(d); return d; },
      bun(x, w) { w = w || 140; const hh = w * 172 / 120, feet = 588;
        scene.append(h('div', { class: 'cs', style: 'left:' + (x + w * 0.18) + 'px;top:' + (feet - 12) + 'px;width:' + (w * 0.64) + 'px;height:18px;z-index:29' }));
        ctx.bunEl = h('div', { class: 'cr-bun', style: 'left:' + x + 'px;top:' + (feet - hh) + 'px', html: bunny({ w }) }); scene.append(ctx.bunEl); },
      say(html, x, y, bad) {
        if (sayEl) sayEl.remove();
        if (!bad) lastGood = [html, x, y];
        sayEl = h('div', { class: 'cr-say' + (bad ? ' bad' : ''), style: 'left:' + x + 'px;top:' + y + 'px' }); sayEl.innerHTML = html; scene.append(sayEl);
        if (bad) { sfx.bad(); const me = sayEl; setTimeout(() => { if (sayEl === me) { if (lastGood) ctx.say(lastGood[0], lastGood[1], lastGood[2]); else me.remove(); } }, 2600); }
        return sayEl;
      },
      go(label, fn, disabled) {
        if (goBtn) goBtn.remove();
        goBtn = h('button', { class: 'cr-go', 'data-go': '1', onclick: () => { if (!goBtn.disabled) fn(); } }, label);
        goBtn.disabled = !!disabled; el.append(goBtn); return goBtn;
      },
      enable(on) { if (goBtn) goBtn.disabled = !on; },
      /* 做错一次：记下来，第一次错团子自动来帮忙 */
      wrong(html, x, y) { CR.fails++; ctx.say(html, x, y, true); if (CR.fails === 1 && tipIdx === 0 && ctx.tips) setTimeout(() => help(true), 1200); },
      pop(x, y) {
        sfx.good();
        [[-80, -60], [80, -70], [-100, 20], [100, 30], [0, -100]].forEach((d, i) => {
          const p = h('div', { class: 'cr-pop', style: 'left:' + x + 'px;top:' + y + 'px;--dx:' + d[0] + 'px;--dy:' + d[1] + 'px' }, i % 2 ? '✨' : '⭐');
          scene.append(p); setTimeout(() => p.remove(), 1100);
        });
        if (ctx.bunEl) { ctx.bunEl.classList.remove('hop'); void ctx.bunEl.offsetWidth; ctx.bunEl.classList.add('hop'); }
      },
      done(stationLearn) {          // 这一步做完，过一会儿进下一步
        if (isMath) {
          const stars = CR.solved ? 1 : CR.fails + CR.hints <= 1 ? 3 : CR.fails + CR.hints <= 3 ? 2 : 1;
          CR.cStars = stars; CR.cLearn = stationLearn;
          const S = App.S, m = CR.math;
          if (stars >= 2) S.cpg[m]++;
          S.clv[m] = Math.min(C.MAX[m], 1 + Math.floor(S.cpg[m] / 2));
          App.save();
        }
        if (goBtn) goBtn.disabled = true;
        const me = CR;
        setTimeout(() => { if (CR === me) next(); }, 1300);   // 中途回山谷就不往下走
      },
      tips: null, solve: null
    };
    function help(auto) {
      if (!ctx.tips) return;
      el.querySelectorAll('.cr-tip').forEach(x => x.remove());
      const list = ctx.tips();
      let html;
      if (tipIdx < list.length) { html = list[tipIdx]; tipIdx++; if (auto !== true) CR.hints++; }
      else { CR.solved = true; ctx.solve(); html = '我做给你看～看明白了就点右下角的按钮。'; }
      const b = h('div', { class: 'cr-tip', onclick: () => b.remove() }); b.innerHTML = '<b>团子：</b>' + html;
      b.append(h('button', { class: 'x', onclick: () => b.remove() }, '✕'));
      el.append(b); sfx.pop();
    }
    if (isMath) el.append(h('button', { class: 'cr-help', 'data-help': '1', onclick: () => help(false) }, h('span', { class: 'c', html: Art.res('cat', 58) }), '问团子'));
    return ctx;
  }

  function next() {
    CR.i++;
    if (CR.i >= CR.flow.length) { finish(); return; }
    if (CR.flow[CR.i] === 'act') { startAct(); return; }
    render();
  }
  /* 全部步骤做完：原玩法和动脑那一步一起算星星 */
  function finish() {
    const j = JOBS[CR.job], cs = CR.cStars || 3, as = CR.aStars || 3, final = Math.min(3, Math.round((cs + as) / 2));
    const used = Object.assign({}, j.need);   // 多磨的麦穗是阿栗出的，不从背包扣
    const learn = [CR.cLearn, CR.aRes && CR.aRes.learn].filter(Boolean).join('<br>');
    App.S.ccount++; App.save();
    const done = CR; CR = null;
    App.stage.innerHTML = '';      // 厨房的计时器、团子提示不能压在过关卡上面
    App.finishJob(done.job, final, Object.assign({}, done.aRes || {}, { learn }), used);
  }

  /* 最后一步：原来的数学玩法，做完一起算星星 */
  function startAct() {
    const j = JOBS[CR.job];
    App.stage.innerHTML = '';
    const me = CR;
    if (CR.pre) App.preOrder = { act: j.act, o: CR.pre };
    App.playJob(CR.job, (stars, res) => {
      if (CR !== me) return;
      CR.aStars = stars; CR.aRes = res;
      next();        // 原玩法不一定是最后一步（面包：先称料，再揉面、烘烤）
    });
  }

  /* ── 每一步 ── */
  const STATION = {};

  /* ① 磨面：1 束磨出多少克，至少磨几束 */
  STATION.mill = function (x) {
    const o = x.o.mill;
    let n = x.isMath ? 1 : o.ans, busy = false;
    x.put('<div class="cs" style="left:340px;top:566px;width:330px;height:50px"></div><div class="mill"><div class="cyl b"></div><div class="gap"></div><div class="cyl s"></div><div class="peg"></div></div><div class="spout"></div><div class="flour">' +
      Array.from({ length: 10 }, (_, i) => '<i style="left:' + (i % 4) * 8 + 'px;animation-delay:-' + (i * 0.1).toFixed(1) + 's;--dx:' + ((i % 5) * 4 - 8) + 'px"></i>').join('') + '</div>' +
      '<div class="cs" style="left:690px;top:600px;width:160px;height:30px"></div><div class="sack"><div class="fill"></div><b>面粉</b><small></small></div>');
    const pile = x.put(Array.from({ length: 4 }, () => '<span>' + icon('wheat', 72) + '</span>').join(''), '', 'wpile');
    x.put('<div>' + icon('wheat', 40) + '</div><div>1 束 → ' + o.per + ' 克面粉<small>' + (x.isMath ? '要 ' + o.need + ' 克面粉' : '要 ' + o.need + ' 克，磨 ' + o.ans + ' 束就够') + '</small></div>', 'left:330px;top:96px', 'cr-rule');
    const cnt = h('div', { class: 'cr-count', style: 'left:300px;top:612px' });
    const num = h('b', {}, String(n));
    if (x.isMath) cnt.append(h('button', { onclick: () => { if (!busy && n > 1) { n--; num.textContent = n; sfx.tap(); } } }, '－'), num, h('button', { onclick: () => { if (!busy && n < 4) { n++; num.textContent = n; sfx.tap(); } } }, '＋'));
    else cnt.append(h('span', { class: 'lb' }, '磨'), num, h('span', { class: 'lb' }, '束'));
    x.scene.append(cnt);
    if (x.isMath) x.say('至少磨几束？', 560, 626);
    x.bun(860);
    const mill = x.scene.querySelector('.mill'), sack = x.scene.querySelector('.sack');
    x.tips = () => C.tips.mill(o);
    x.solve = () => { n = o.ans; num.textContent = n; };
    x.go('开磨 ▸', () => {
      if (busy) return; busy = true; x.enable(false); sfx.tap();
      const spans = pile.querySelectorAll('span');
      for (let i = 0; i < n; i++) setTimeout(() => {
        spans[i].classList.add('used');
        const f = h('div', { class: 'wfly', style: 'left:' + (60 + i * 74) + 'px;top:470px;--mx:' + (260 - i * 40) + 'px;--ex:' + (370 - i * 74) + 'px', html: icon('wheat', 66) });
        x.scene.append(f); setTimeout(() => f.remove(), 950); sfx.pop();
      }, i * 450);
      setTimeout(() => mill.classList.add('go'), 600);
      const g = o.per * n;
      setTimeout(() => { sack.querySelector('.fill').style.height = Math.min(78, 10 + g / 9) + 'px'; sack.querySelector('small').textContent = g + ' 克'; }, 900 + n * 300);
      setTimeout(() => {
        mill.classList.remove('go');
        const v = x.isMath ? C.judgeMill(o, n) : 'ok';
        if (v === 'ok') { x.pop(760, 520); x.say('面粉刚好够！', 560, 626); x.done(C.learn.mill(o)); return; }
        x.wrong(v === 'less' ? '面粉不够做呀，还差一点！' : '磨多了，浪费了一束麦子～', 560, 626);
        setTimeout(() => { spans.forEach(s => s.classList.remove('used')); sack.querySelector('.fill').style.height = '6px'; sack.querySelector('small').textContent = ''; busy = false; x.enable(true); }, 1600);
      }, 1700 + n * 450);
    });
  };

  /* ② 称料：配方 1 个的量 × 份数，倒到指针停在对的刻度上 */
  STATION.weigh = function (x) {
    const o = x.o.weigh, R = C.RECIPES[x.kind];
    let row = 0, g = 0, timer = null, busy = false;
    let ticks = '';
    for (let i = 0; i <= 20; i++) ticks += '<div class="tick' + (i % 5 ? '' : ' big') + '" style="transform:rotate(' + (-120 + i * 12) + 'deg)"></div>';
    const nums = [0, 250, 500, 750, 1000].map((v, i) => { const a = (-120 + i * 60) * Math.PI / 180; return '<div class="num" style="left:' + (110 + 72 * Math.sin(a)) + 'px;top:' + (100 - 72 * Math.cos(a)) + 'px">' + (v === 1000 ? '1千克' : v) + '</div>'; }).join('');
    x.put('<div class="cs" style="left:380px;top:566px;width:260px;height:44px"></div><div class="scale2"><div class="dial">' + ticks + nums + '<div class="mark" style="display:none"></div><div class="needle"></div><div class="hub"></div></div><div class="cyl p"></div></div>' +
      '<div class="bowl"><div class="in"></div></div><div class="bag"><div class="b"></div></div><div class="kstream"></div>');
    const recipe = x.put('<h4>📜 1 个' + R.n + '要</h4>' + R.weigh.map(w => { const r0 = o.rows.find(q => q.id === w[0]); return r0 ? '<div data-row="' + w[0] + '">' + pic(w[0], 28) + w[1] + '<em>' + r0.per + ' 克</em></div>' : ''; }).join('') +
      '<h4 style="margin-top:6px">这一单还要</h4><div>' + pic('milk', 28) + '鲜牛奶<em>1 瓶</em></div>' + (x.kind === 'cake' ? '<div>' + icon('egg', 28) + '鸡蛋<em>1 个</em></div>' : ''), 'left:40px;top:270px', 'cr-recipe');
    const jars = x.put(o.rows.map((q, i) => '<div data-j="' + i + '"><div class="jar" style="--fill:' + FILL[q.id] + ';--lid:' + LID[q.id] + '"></div><div>' + q.n + '</div></div>').join(''), '', 'jars');
    x.say('做 <b>' + o.n + '</b> 个，每样要 ' + o.n + ' 份', 250, 150);
    const gram = x.isMath ? null : x.put('', '', 'gram');
    x.bun(866, 130);
    const dial = x.scene.querySelector('.dial'), needle = dial.querySelector('.needle'), mark = dial.querySelector('.mark');
    const bag = x.scene.querySelector('.bag'), stream = x.scene.querySelector(".kstream"), inn = x.scene.querySelector('.bowl .in');
    const ang = v => -120 + v * 0.24;
    function show() {
      needle.style.transform = 'rotate(' + ang(g) + 'deg)';
      inn.style.height = (6 + g / 40) + 'px'; inn.style.top = (-4 - g / 80) + 'px';
      if (gram) gram.textContent = '现在 ' + g + ' 克';
    }
    function setRow() {
      const q = o.rows[row]; g = 0; dial.classList.remove('ok'); show();
      bag.querySelector('.b').textContent = q.n;
      jars.querySelectorAll('[data-j]').forEach((d, i) => { d.classList.toggle('on', i === row); d.classList.toggle('ok', i < row); });
      if (!x.isMath) { mark.style.display = ''; mark.style.transform = 'rotate(' + ang(q.target) + 'deg)'; x.say('把' + q.n + '倒到 <b>' + q.target + ' 克</b>（绿色的那一格）', 250, 150); }
    }
    function pour(d) {
      if (busy) return;
      g = Math.max(0, Math.min(1000, g + d)); show();
      if (d > 0) { bag.classList.add('pour'); stream.classList.add('on'); }
    }
    function hold(d) { return {
      onpointerdown: e => { e.preventDefault(); pour(d); clearInterval(timer); timer = setInterval(() => pour(d), 80); },
      onpointerup: stop, onpointerleave: stop, onpointercancel: stop }; }
    function stop() { clearInterval(timer); timer = null; bag.classList.remove('pour'); stream.classList.remove('on'); }
    App.onLeave(stop);
    x.scene.append(h('div', { class: 'pourbar' },
      h('button', Object.assign({ class: 'hold', 'data-pour': '1' }, hold(10)), '按住 倒进去 ⬇'),
      h('button', Object.assign({ 'data-back': '1' }, hold(-10)), '倒回一点')));
    x.tips = () => C.tips.weigh(o, o.rows[row]);
    x.solve = () => { g = o.rows[row].target; show(); };
    setRow();
    x.go('称好了 ✓', () => {
      if (busy) return; stop();
      const q = o.rows[row], v = C.judgeWeigh(q, g);
      if (v !== 'ok') { if (x.isMath) x.wrong(v === 'less' ? '还不够哦，再倒一点' : '倒多啦，倒回一点', 250, 150); else x.say(v === 'less' ? '还没到绿色那一格' : '过了绿色那一格啦', 250, 150, true); return; }
      busy = true; dial.classList.add('ok'); x.pop(510, 470);
      const rr = recipe.querySelector('[data-row="' + q.id + '"]'); if (rr) rr.classList.add('ok');
      x.say('叮！' + q.n + ' ' + q.target + ' 克 ✓', 250, 150);
      setTimeout(() => {
        row++;
        if (row >= o.rows.length) { x.done(C.learn.weigh(o)); return; }
        busy = false; setRow();
      }, 1200);
    });
  };

  /* ③ 打蛋搅拌（蛋糕）：磕蛋、倒牛奶、在碗里画圈 */
  STATION.whisk = function (x) {
    x.put('<div class="cs" style="left:330px;top:530px;width:360px;height:56px"></div><div class="mix"><div class="rim"></div><div class="bw"></div><div class="bat"><div class="sw"></div></div><div class="whisk"><div class="h"></div><div class="w"></div></div></div>');
    const bat = x.scene.querySelector('.bat'), sw = bat.querySelector('.sw'), whisk = x.scene.querySelector('.whisk');
    let left = 2, turned = 0, last = null;
    const ring = x.put('<svg width="120" height="120"><circle cx="60" cy="60" r="50" fill="#fff" stroke="#ffe0ea" stroke-width="12"/><circle class="pr" cx="60" cy="60" r="50" fill="none" stroke="#ff8fab" stroke-width="12" stroke-dasharray="314" stroke-dashoffset="314" stroke-linecap="round"/></svg><b>' + icon('egg', 40) + '</b>', '', 'ring');
    const pr = ring.querySelector('.pr');
    x.say('点鸡蛋和牛奶，放进碗里', 250, 130);
    [150].forEach((ex, i) => {
      const b = h('button', { class: 'egg', 'data-egg': i, style: 'left:' + ex + 'px;top:' + (494 + (i % 2) * 12) + 'px;--tx:' + (420 - ex) + 'px;--ty:-170px', onclick: () => {
        if (b.classList.contains('gone')) return; b.classList.add('gone'); sfx.pop();
        setTimeout(() => bat.append(h('i', { class: 'yk', style: 'left:' + (110 + i * 50) + 'px;top:' + (14 + (i % 2) * 10) + 'px' })), 380);
        if (--left === 0) ready();
      } });
      x.scene.append(b);
    });
    const milk = h('button', { class: 'carton', 'data-milk': '1', style: 'left:250px;top:440px', html: pic('milk', 100), onclick: () => {
      if (milk.classList.contains('gone')) return; milk.classList.add('gone'); sfx.pop(); sw.style.opacity = '.45';
      if (--left === 0) ready();
    } });
    x.scene.append(milk);
    x.bun(860);
    x.go('搅好了 ▸', () => x.done(), true);
    function ready() {
      x.say('在碗里画圈，搅 2 圈', 250, 130);
      x.scene.append(h('div', { class: 'swipe2' }), h('div', { class: 'handO' }, '👆'));
      const pad = h('div', { class: 'pad', 'data-pad': '1' });
      x.scene.append(pad);
      const move = e => {
        const r = pad.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const a = Math.atan2(e.clientY - cy, e.clientX - cx);
        if (last !== null) { let d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; turned += Math.abs(d); }
        last = a;
        whisk.style.transform = 'translate(' + (Math.cos(a) * 80) + 'px,' + (Math.sin(a) * 16) + 'px)';
        const p = Math.min(1, turned / (4 * Math.PI));
        pr.setAttribute('stroke-dashoffset', String(314 * (1 - p)));
        sw.style.opacity = String(0.45 + p * 0.55); sw.style.transform = 'rotate(' + (turned * 40) + 'deg)';
        bat.querySelectorAll('.yk').forEach(y => { y.style.opacity = String(1 - p); });
        if (p >= 1 && !x.mixed) { x.mixed = true; x.scene.querySelectorAll('.handO,.swipe2').forEach(z => z.remove()); x.pop(510, 330); x.say('面糊顺滑啦！', 250, 130); x.enable(true); }
      };
      pad.addEventListener('pointerdown', e => { last = null; try { pad.setPointerCapture(e.pointerId); } catch (er) { /* 忽略 */ } move(e); });
      pad.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') move(e); });
      pad.addEventListener('pointerup', () => { last = null; });
    }
  };

  /* ③ 揉面（面包）：倒牛奶，点面团揉 8 下 */
  STATION.knead = function (x) {
    x.put('<div class="cs" style="left:340px;top:540px;width:350px;height:40px"></div><div class="kboard"></div>');
    let n = 0, milkIn = false;
    const dots = x.put(Array.from({ length: 8 }, () => '<i></i>').join(''), '', 'dots');
    const dough = h('button', { class: 'dough', 'data-dough': '1', onclick: () => {
      if (!milkIn) { x.say('先倒牛奶，面才揉得动', 250, 130, true); return; }
      if (n >= 8) return;
      dough.classList.add('sq'); setTimeout(() => dough.classList.remove('sq'), 150); sfx.pop();
      dots.children[n].classList.add('on'); n++;
      if (n === 8) { x.pop(515, 380); x.say('面团又软又滑！', 250, 130); x.enable(true); }
    } });
    x.scene.append(dough);
    const milk = h('button', { class: 'carton', 'data-milk': '1', style: 'left:170px;top:430px', html: pic('milk', 100), onclick: () => {
      if (milkIn) return; milkIn = true; milk.classList.add('gone'); sfx.pop(); x.say('点面团，揉 8 下', 250, 130);
    } });
    x.scene.append(milk);
    x.say('先倒牛奶，再揉面', 250, 130);
    const KEY = { 面粉: 'flour', 白糖: 'sugar', 草莓酱: 'jam', 黄油: 'butter' }[App.lastWeigh];
    if (KEY) {   /* 刚才称好的配料，先飞进面团（一次性动画） */
      const jar = h('span', { class: 'kin', html: pic(KEY, 84) }); x.scene.append(jar);
      const lab = x.put(App.lastWeigh + ' 倒进去啦', '', 'klab');
      setTimeout(() => { dough.classList.add('sq'); setTimeout(() => dough.classList.remove('sq'), 200); }, 1400);
      setTimeout(() => { jar.remove(); lab.remove(); }, 1800);
    }
    x.bun(860);
    x.go('揉好了 ▸', () => x.done(), true);
  };

  /* ④ 烘烤：下午几点开始，烤几分钟，几点出炉 */
  STATION.bake = function (x) {
    const o = x.o.bake, hm = C.hm;
    let H = o.h, M = o.m, busy = false;
    let cn = ''; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; cn += '<div class="n" style="left:' + (65 + 52 * Math.sin(a)) + 'px;top:' + (64 - 52 * Math.cos(a)) + 'px">' + i + '</div>'; }
    x.put('<div class="ovtop"></div><div class="cs" style="left:210px;top:556px;width:440px;height:50px"></div><div class="oven"><div class="obody"></div><div class="top"><div class="knob"></div><div class="knob" style="transform:rotate(60deg)"></div><div style="margin-left:auto">🔥 180°</div></div>' +
      '<div class="door"><div class="glass"><div class="coil"></div><div class="pan"></div><div class="cakeIn"' + (x.kind === 'bread' ? ' style="border-radius:60px 60px 10px 10px;width:150px;margin-left:-75px"' : '') + '></div></div><div class="handleD"></div></div></div>' +
      '<div class="clock">' + cn + '<div class="hh"></div><div class="mm"></div><div class="hub"></div></div><div class="now">开烤 下午 ' + hm(o.h, o.m) + '</div>');
    const hh = x.scene.querySelector('.clock .hh'), mm = x.scene.querySelector('.clock .mm'), oven = x.scene.querySelector('.oven');
    const hands = (h0, m0) => { hh.style.transform = 'rotate(' + ((h0 % 12) * 30 + m0 * 0.5) + 'deg)'; mm.style.transform = 'rotate(' + (m0 * 6) + 'deg)'; };
    hands(o.h, o.m);
    const dg = h('div', { class: 'dg' });
    const show = () => { dg.textContent = '下午 ' + hm(H, M); };
    x.scene.append(h('div', { class: 'timer' }, h('small', {}, '烤 ' + o.dur + ' 分钟，' + (x.isMath ? '几点出炉？' : hm(o.eh, o.em) + ' 出炉')), dg));
    if (x.isMath) {
      const row = (lb, f) => h('div', { class: 'cr-count', style: 'left:690px;top:' + (lb === '时' ? 418 : 512) + 'px' },
        h('button', { onclick: () => { if (!busy) { f(-1); show(); sfx.tap(); } } }, '－'), h('span', { class: 'lb' }, lb), h('button', { onclick: () => { if (!busy) { f(1); show(); sfx.tap(); } } }, '＋'));
      x.scene.append(row('时', d => { H = Math.max(1, Math.min(6, H + d)); }), row('分', d => { M = (M + d * 5 + 60) % 60; }));
    } else { H = o.eh; M = o.em; }
    show();
    x.bun(30, 130);
    x.tips = () => C.tips.bake(o);
    x.solve = () => { H = o.eh; M = o.em; show(); };
    x.go('开烤 ▸', () => {
      if (busy) return;
      const v = x.isMath ? C.judgeBake(o, H, M) : 'ok';
      if (v !== 'ok') { x.wrong(v === 'early' ? '那时候' + (x.kind === 'bread' ? '面包' : '蛋糕') + '还没烤熟呢' : '那时候就烤焦啦', 300, 140); return; }
      busy = true; x.enable(false); oven.classList.add('hot'); sfx.tap();
      for (let i = 0; i < 6; i++) x.put('', 'left:' + (330 + i * 40) + 'px;top:200px;animation-delay:-' + (i * 0.5) + 's;--dx:' + (i % 2 ? 20 : -20) + 'px', 'steam');
      setTimeout(() => { oven.classList.add('done'); hands(o.eh, o.em); }, 200);
      setTimeout(() => { oven.classList.remove('hot'); x.pop(430, 400); x.say('叮！下午 ' + hm(o.eh, o.em) + '，出炉啦！', 300, 140); x.done(C.learn.bake(o)); }, 3000);
    });
  };

  /* ⑤ 装饰（蛋糕）：摆 8 颗草莓、撒糖粒 */
  STATION.deco = function (x) {
    let s = '<div class="cs" style="left:430px;top:574px;width:160px;height:26px"></div><div class="stand"><div class="foot"></div><div class="leg"></div><div class="cyl sp"></div><div class="cake"><div class="cyl k"><i></i></div>';
    [20, 60, 110, 160, 196].forEach(d => s += '<div class="drip" style="left:' + d + 'px;height:' + (24 + d % 3 * 8) + 'px"></div>');
    x.put(s + '</div></div>');
    const stand = x.scene.querySelector('.stand');
    let left = 8;
    const cnt = x.put(icon('berry', 40) + ' 还有 <b>8</b> 颗', '', 'berries');
    const spots = [];
    const place = sp => {
      if (!sp || sp.classList.contains('on')) return;
      sp.classList.add('on'); sp.innerHTML = icon('berry', 34); sfx.pop(); left--;
      cnt.querySelector('b').textContent = left;
      if (!left) { x.pop(510, 330); x.say('好漂亮的蛋糕！', 250, 130); x.enable(true); }
    };
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, sp = h('button', { class: 'spot', 'data-spot': i, style: 'left:' + (110 + Math.cos(a) * 78) + 'px;top:' + (70 + Math.sin(a) * 19) + 'px', onclick: () => place(sp) });
      spots.push(sp); stand.append(sp);
    }
    /* 手机上虚线圈太小：点蛋糕上任何地方，草莓放到离手指最近的空位 */
    const tap = h('div', { class: 'caketap', 'data-caketap': '1' });
    tap.addEventListener('pointerdown', e => {
      e.preventDefault();
      let best = null, bd = 1e9;
      spots.forEach(sp => { if (sp.classList.contains('on')) return; const r = sp.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (d < bd) { bd = d; best = sp; } });
      place(best);
    });
    stand.append(tap);
    x.say('把 8 颗草莓摆在奶油上', 250, 130);
    x.scene.append(h('div', { class: 'tools2' }, h('button', { onclick: () => {
      sfx.tap();
      for (let i = 0; i < 12; i++) stand.append(h('i', { class: 'spr', style: 'left:' + (30 + Math.random() * 160) + 'px;top:' + (52 + Math.random() * 34) + 'px;background:' + ['#ff6b81', '#ffd32a', '#48dbfb', '#b983ff', '#7bed9f'][i % 5] + ';transform:rotate(' + (Math.random() * 180) + 'deg)' }));
    } }, '撒糖粒 ✨')));
    x.bun(860);
    x.go('装好了 ▸', () => x.done(), true);
  };
})();
