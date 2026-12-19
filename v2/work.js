/* 彩虹谷 · 其余居民的分步制作：动手 → 备料（隔一单动脑）→ 原来的数学玩法 → 动手收尾
 * 每件事的流程和备料的数学在 workrules.js，图在 workart.js。
 * 动手的三种：pieces 点一下放一个（点哪里都行，放到最近的空位）、rub 画圈擦/绕、hold 按住慢慢满。
 */
(function () {
  'use strict';
  const { h, sfx, bunny } = App;
  const { ITEMS, JOBS, RES } = V;
  const R = window.WorkRules, A = window.WorkArt;
  const TICON = { pieces: '👆', rub: '🌀', hold: '✋', prep: '🧺', act: '💡' };
  const PLACE = {
    bakery: '--w1:#fff6ea;--w2:#f8e2d4;--t1:#fde7d2;--t2:#f2cba6;--f1:#c88b5c;--f2:#a96c3f;--lamp:#ff8fab',
    workshop: '--w1:#f8f1ff;--w2:#eadcfb;--t1:#f6eeff;--t2:#dcc8f6;--f1:#b08ad8;--f2:#8a64bb;--lamp:#c79bff',
    market: '--w1:#fff6e4;--w2:#ffe4bd;--t1:#ffecc9;--t2:#f2c48f;--f1:#d98a4a;--f2:#b36630;--lamp:#ffb86b',
    garden: '--w1:#eefcf2;--w2:#cdeedb;--t1:#efdcc0;--t2:#cfa97c;--f1:#9a6c44;--f2:#76502f;--lamp:#7bd88f',
    post: '--w1:#eef7ff;--w2:#d3e9fb;--t1:#e6f3ff;--t2:#bcd9f2;--f1:#5d93c8;--f2:#3f6f9c;--lamp:#7fd0f5',
    tower: '--w1:#433a70;--w2:#685494;--t1:#e2d7f8;--t2:#ae9bdc;--f1:#6d58a8;--f2:#4c3a7e;--lamp:#ffd166',
    stage: '--w1:#fff1f6;--w2:#ffd8e5;--t1:#fbe5c8;--t2:#e8b98a;--f1:#c97a5a;--f2:#a35a3e;--lamp:#ffd166'
  };
  let WK = null;
  const Down_MAX = act => (window.QX && QX.MAX && QX.MAX[act]) || 99;

  /* 做到一半点返回：先问一句，免得手滑丢了进度 */
  App.askLeave = function (leave) {
    const veil = h('div', { class: 'veil wk-ask', onclick: e => { if (e.target === veil) veil.remove(); } },
      h('div', { class: 'sheet' }, h('div', { class: 'wk-askpic', html: bunny({ w: 90 }) }), h('h2', {}, '现在回山谷吗？'), h('p', {}, '这一单还没做完，回去就要重新做哦'),
        h('div', { class: 'wk-askbtn' },
          h('button', { class: 'btn primary', 'data-stay': '1', onclick: () => veil.remove() }, '继续做'),
          h('button', { class: 'btn', 'data-leave': '1', onclick: () => { veil.remove(); leave(); } }, '回山谷'))));
    App.stage.append(veil); sfx.pop();
  };

  App.screens.work = function (jobId, at) {
    const S = App.S, J = R.JOBS[jobId];
    S.wlv = S.wlv || 1; S.wpg = S.wpg || 0; S.wcount = S.wcount || 0;
    const rng = Logic.makeRng((S.seed * 37 + S.wcount * 1013 + jobId.length * 17) >>> 0);
    const math = S.wcount % 2 === 0;
    WK = { job: jobId, J, flow: ['before', 'prep', 'act', 'after'], i: at || 0, math, fails: 0, hints: 0, solved: false,
      o: R.prep(math ? S.wlv : Math.min(2, S.wlv), rng, jobId) };
    render();
  };

  const stepOf = k => k === 'before' || k === 'after' ? WK.J[k] : null;
  const nameOf = k => k === 'prep' ? '备料' : k === 'act' ? '一起想' : WK.J[k].n;
  const iconOf = k => k === 'prep' ? TICON.prep : k === 'act' ? TICON.act : TICON[WK.J[k].t];

  function render() {
    App.stage.innerHTML = '';
    App.music.tune('shop');
    const j = JOBS[WK.job], r = RES[j.res], st = WK.flow[WK.i], isMath = st === 'prep' && WK.math;
    const el = h('div', { class: 'screen cr wk wk-' + WK.J.place, style: PLACE[WK.J.place] });
    el.innerHTML = room(WK.J.place);
    const steps = h('div', { class: 'cr-steps' });
    WK.flow.forEach((k, i) => {
      if (i) steps.append(h('b'));
      steps.append(h('span', { class: (i < WK.i ? 'done' : i === WK.i ? 'on' : '') + ((k === 'prep' && WK.math) || k === 'act' ? ' m' : ''), title: nameOf(k) }, h('i', { class: 'wk-si' }, iconOf(k))));
    });
    el.append(h('div', { class: 'cr-hud' },
      h('button', { class: 'round', 'data-back': '1', onclick: () => App.askLeave(() => { WK = null; App.go('map'); }) }, '◂'),
      h('div', { class: 'cr-chip' }, h('div', { class: 'av', html: Art.res(j.res, 54) }), h('div', {}, j.n, h('small', {}, '和' + r.n + '一起做'))),
      isMath ? h('div', { class: 'cr-tag brain' }, '💡 动脑') : null,
      steps));
    const scene = h('div', { class: 'cr-scene wk-scene' });   // 换一步时从右边滑进来
    el.append(scene);
    App.stage.append(el);
    const x = makeCtx(el, scene, isMath);
    if (st === 'prep') prep(x);
    else { const s = stepOf(st); STATION[s.t](x, s); }
  }

  /* 背景：墙、窗、灯、台面，各家不一样的小摆设 */
  function room(place) {
    const night = place === 'tower';
    let s = '<div class="kit"></div>' + (night ? '<div class="wk-stars">' + Array.from({ length: 18 }, (_, i) => '<i style="left:' + (30 + (i * 137) % 960) + 'px;top:' + (20 + (i * 71) % 260) + 'px;animation-delay:-' + (i * .37).toFixed(2) + 's"></i>').join('') + '</div>' : '<div class="krays"></div>') +
      '<div class="kwin' + (night ? ' night' : '') + '"><div class="sun"></div><div class="cl" style="left:10px"></div><div class="cl" style="left:120px;top:70px;animation-delay:-9s"></div><div class="hill"></div></div><div class="sill"></div>' +
      '<div class="lamp" style="left:600px"></div><div class="glow" style="left:460px;top:60px;width:300px;height:220px"></div>' +
      '<div class="lamp" style="left:880px;height:50px"></div><div class="glow" style="left:770px;top:40px;width:240px;height:180px;animation-delay:-2s"></div>' +
      DECO[place]() +
      '<div class="counter"><div class="cTop"></div><div class="cEdge"></div><div class="cFront"><i style="left:60px"></i><i style="left:300px"></i><i style="left:540px"></i><i style="left:780px"></i></div></div><div class="motes">';
    for (let i = 0; i < 12; i++) s += '<i style="left:' + (60 + i * 77) + 'px;top:' + (240 + (i * 53) % 260) + 'px;animation-delay:-' + (i * 0.7).toFixed(1) + 's"></i>';
    return s + '</div><div class="light"></div><div class="vign"></div>';
  }
  const DECO = {
    bakery: () => '<div class="wk-shelf">' + ['bread', 'cake', 'bread', 'wheat'].map((k, i) => '<span style="left:' + (14 + i * 70) + 'px">' + Art.item(k, 56) + '</span>').join('') + '</div>',
    workshop: () => '<div class="wk-garland">' + Array.from({ length: 9 }, (_, i) => '<i style="--c:' + ['#ff8fab', '#ffd166', '#7fd0f5', '#c79bff', '#7bd88f'][i % 5] + ';left:' + (i * 40) + 'px;top:' + (Math.sin(i / 8 * Math.PI) * 30) + 'px;animation-delay:-' + i * .3 + 's"></i>').join('') + '</div><div class="wk-yarn">' + ['#ff8fab', '#c79bff', '#7fd0f5'].map((c, i) => '<i style="--c:' + c + ';left:' + i * 74 + 'px"></i>').join('') + '</div>',
    market: () => '<div class="wk-awning">' + Array.from({ length: 13 }, (_, i) => '<i style="left:' + i * 80 + 'px"></i>').join('') + '</div><div class="wk-crates"><i></i><i style="left:96px"></i><b>' + Art.pic('box', 44) + '</b></div>',
    garden: () => '<div class="wk-pots">' + ['#ff8fab', '#ffd166', '#c79bff'].map((c, i) => '<i style="--c:' + c + ';left:' + i * 92 + 'px;animation-delay:-' + i * .6 + 's"></i>').join('') + '</div>' + [0, 1].map(i => '<div class="wk-fly" style="top:' + (150 + i * 70) + 'px;animation-delay:-' + i * 4 + 's">🦋</div>').join(''),
    post: () => '<div class="wk-slots">' + Array.from({ length: 8 }, (_, i) => '<i>' + (i % 3 ? '' : Art.pic('letter', 30)) + '</i>').join('') + '</div><div class="wk-env">' + Art.pic('letter', 46) + '</div>',
    tower: () => '<div class="wk-gear g1"></div><div class="wk-gear g2"></div>',
    stage: () => '<div class="wk-curt l"></div><div class="wk-curt r"></div><div class="wk-spot s1"></div><div class="wk-spot s2"></div>'
  };

  /* ── 小工具（和阿栗那边一样的用法） ── */
  function makeCtx(el, scene, isMath) {
    let goBtn = null, tipIdx = 0, sayEl = null, lastGood = null;
    const x = {
      el, scene, isMath, o: WK.o,
      put(html, css, cls) { const d = h('div', { class: cls || '', style: css || '' }); d.innerHTML = html; scene.append(d); return d; },
      bun(left, w) { w = w || 130; const hh = w * 172 / 120, feet = 588;
        scene.append(h('div', { class: 'cs', style: 'left:' + (left + w * 0.18) + 'px;top:' + (feet - 12) + 'px;width:' + (w * 0.64) + 'px;height:18px;z-index:29' }));
        x.bunEl = h('div', { class: 'cr-bun', style: 'left:' + left + 'px;top:' + (feet - hh) + 'px', html: bunny({ w }) }); scene.append(x.bunEl); },
      say(html, left, top, bad) {
        if (sayEl) sayEl.remove();
        if (!bad) lastGood = [html, left, top];
        sayEl = h('div', { class: 'cr-say' + (bad ? ' bad' : ''), style: 'left:' + left + 'px;top:' + top + 'px' }); sayEl.innerHTML = html; scene.append(sayEl);
        if (bad) { sfx.bad(); const me = sayEl; setTimeout(() => { if (sayEl === me) { if (lastGood) x.say(lastGood[0], lastGood[1], lastGood[2]); else me.remove(); } }, 2600); }
      },
      go(label, fn, disabled) {
        if (goBtn) goBtn.remove();
        goBtn = h('button', { class: 'cr-go', 'data-go': '1', onclick: () => { if (!goBtn.disabled) fn(); } }, label);
        goBtn.disabled = !!disabled; el.append(goBtn); return goBtn;
      },
      enable(on) { if (goBtn) goBtn.disabled = !on; },
      wrong(html, left, top) { WK.fails++; x.say(html, left, top, true); if (WK.fails === 1 && tipIdx === 0 && x.tips) setTimeout(() => help(true), 1200); },
      pop(px, py) {
        sfx.good();
        [[-80, -60], [80, -70], [-100, 20], [100, 30], [0, -100]].forEach((d, i) => {
          const p = h('div', { class: 'cr-pop', style: 'left:' + px + 'px;top:' + py + 'px;--dx:' + d[0] + 'px;--dy:' + d[1] + 'px' }, i % 2 ? '✨' : '⭐');
          scene.append(p); setTimeout(() => p.remove(), 1100);
        });
        if (x.bunEl) { x.bunEl.classList.remove('hop'); void x.bunEl.offsetWidth; x.bunEl.classList.add('hop'); }
      },
      done(learn) {
        if (isMath) {
          const stars = WK.solved ? 1 : WK.fails + WK.hints <= 1 ? 3 : WK.fails + WK.hints <= 3 ? 2 : 1;
          WK.pStars = stars;
          const S = App.S;
          if (stars >= 2) S.wpg++;
          S.wlv = Math.min(R.MAX, 1 + Math.floor(S.wpg / 2));
          App.save();
        }
        if (learn) WK.pLearn = learn;
        if (goBtn) goBtn.disabled = true;
        const me = WK;
        setTimeout(() => { if (WK === me) next(); }, 1300);   // 中途回山谷就不往下走
      },
      tips: null, solve: null
    };
    function help(auto) {
      if (!x.tips) return;
      el.querySelectorAll('.cr-tip').forEach(t => t.remove());
      const list = x.tips();
      let html;
      if (tipIdx < list.length) { html = list[tipIdx]; tipIdx++; if (auto !== true) WK.hints++; }
      else { WK.solved = true; x.solve(); html = '我做给你看～看明白了就点右下角的按钮。'; }
      const b = h('div', { class: 'cr-tip', onclick: () => b.remove() }); b.innerHTML = '<b>团子：</b>' + html;
      b.append(h('button', { class: 'x', onclick: () => b.remove() }, '✕'));
      el.append(b); sfx.pop();
    }
    if (isMath) el.append(h('button', { class: 'cr-help', 'data-help': '1', onclick: () => help(false) }, h('span', { class: 'c', html: Art.res('cat', 58) }), '问团子'));
    return x;
  }

  function next() {
    WK.i++;
    if (WK.flow[WK.i] === 'act') { startAct(); return; }
    if (WK.i >= WK.flow.length) { finish(); return; }
    render();
  }
  function startAct() {
    App.stage.innerHTML = '';
    const me = WK, S = App.S, act = JOBS[WK.job].act, orig = S.lv[act];
    let back = () => {};
    if (WK.math && orig > 1) {          // 备料已经动过脑，这一单的原玩法降一级，不让数学挤在一起
      S.lv[act] = orig - 1;
      let done = false;
      back = () => { if (done) return; done = true; S.lv[act] = Math.min(Down_MAX(act), S.lv[act] + 1); App.save(); };
      App.onLeave(back);
    }
    App.playJob(WK.job, (stars, res) => { back(); if (WK !== me) return; WK.aStars = stars; WK.res = res; WK.i++; render(); });
  }
  function finish() {
    const done = WK; WK = null;
    const final = done.math && done.pStars ? Math.min(3, Math.round((done.pStars + done.aStars) / 2)) : done.aStars;
    const learn = [done.math ? done.pLearn : null, done.res.learn].filter(Boolean).join('<br>');
    App.S.wcount++; App.save();
    App.stage.innerHTML = '';
    App.finishJob(done.job, final, Object.assign({}, done.res, { learn }));
  }

  /* ── 备料：做 1 件要几个 × 做几件，篮子里已经有的要减掉 ── */
  function prep(x) {
    const o = x.o, J = WK.J, one = J.one, math = x.isMath;
    const vals = o.rows.map(q => math ? 0 : q.target);
    x.put('<h4>📜 做 1 ' + one + '要</h4>' + o.rows.map(q => '<div>' + A.icon(q.ic, 30) + q.name + '<em>' + q.per + ' ' + q.u + '</em></div>').join('') +
      '<h4 class="n">这一单做 <b>' + o.n + '</b> ' + one + '</h4>', 'left:40px;top:262px', 'cr-recipe wk-card');
    const bask = x.put(A.base('basket'), 'left:318px;top:270px', 'wk-bask');
    const inBask = h('div', { class: 'wk-in' }); bask.append(inBask);
    const tags = h('div', { class: 'wk-btag' }); bask.append(tags);
    const showBask = (got) => {
      inBask.innerHTML = ''; tags.innerHTML = '';
      o.rows.forEach((q, i) => {
        const n = (got ? got[i] : 0) + q.have;
        for (let k = 0; k < Math.min(n, 7); k++) inBask.append(h('span', { style: 'left:' + (60 + k * 24 + i * 12) + 'px;top:' + (i * 34 + (k % 2) * 8) + 'px', html: A.icon(q.ic, 42) }));
        if (n) tags.append(h('div', { html: A.icon(q.ic, 24) + '<b>' + n + '</b>' + q.u }));
      });
    };
    showBask(null);
    const panel = h('div', { class: 'wk-rows' });
    const nums = [];
    o.rows.forEach((q, i) => {
      const num = h('b', {}, String(vals[i]));
      nums.push(num);
      const bump = d => () => { if (x.busy) return; vals[i] = Math.max(0, Math.min(99, vals[i] + d)); num.textContent = vals[i]; sfx.tap(); };
      const ctl = math ? h('div', { class: 'ctl' }, h('button', { style: 'grid-area:m', onclick: bump(-1) }, '−'), num, h('button', { style: 'grid-area:p', onclick: bump(1) }, '+'), q.target >= 10 ? h('button', { class: 's', style: 'grid-area:mm', onclick: bump(-10) }, '−10') : null, q.target >= 10 ? h('button', { class: 's', style: 'grid-area:pp', onclick: bump(10) }, '+10') : null)
        : h('div', { class: 'ctl' }, h('span', { class: 'lb' }, '拿'), num);
      panel.append(h('div', { class: 'wk-row', 'data-row': i }, h('div', { class: 'bin' + (math ? ' can' : ''), 'data-bin': i, onclick: math ? bump(1) : null, html: A.icon(q.ic, 54) }), h('div', { class: 'nm' }, q.name, h('small', {}, q.have ? '篮子里有 ' + q.have + ' ' + q.u : math ? '要拿几' + q.u + '？' : '数好了')), ctl, h('span', { class: 'u' }, q.u)));
    });
    x.scene.append(panel);
    x.bun(612, 110);
    const have = o.rows.find(q => q.have);
    if (math) x.say(have ? '篮子里已经有 <b>' + have.have + '</b> ' + have.u + have.name + '，还要拿几' + have.u + '？' : '做 <b>' + o.n + '</b> ' + one + '，每样要拿几个？', 330, 168);
    else x.say('数好了，装进篮子吧', 330, 168);
    x.tips = () => { const bad = o.rows.findIndex((q, i) => vals[i] !== q.target); return R.tips(o, o.rows[bad < 0 ? 0 : bad]); };
    x.solve = () => { o.rows.forEach((q, i) => { vals[i] = q.target; nums[i].textContent = q.target; }); };
    x.go('装进篮子 ▸', () => {
      if (x.busy) return;
      if (math && vals.some(v => !v)) { x.say('每样都要拿一些哦', 330, 168, true); return; }
      x.busy = true; x.enable(false);
      o.rows.forEach((q, i) => {
        for (let k = 0; k < Math.min(vals[i], 5); k++) setTimeout(() => {
          const f = h('div', { class: 'wk-fly1', style: 'left:' + (700) + 'px;top:' + (230 + i * 118) + 'px;--tx:' + (-260 + k * 14) + 'px;--ty:' + (120 - i * 90) + 'px', html: A.icon(q.ic, 44) });
          x.scene.append(f); setTimeout(() => f.remove(), 700); sfx.pop();
        }, (i * 5 + k) * 120);
      });
      setTimeout(() => {
        showBask(vals);
        const bad = o.rows.findIndex((q, i) => R.judgeRow(q, vals[i]) !== 'ok');
        if (bad < 0) {
          x.pop(450, 380);
          x.say('备齐啦！' + o.rows.map((q, i) => q.name + ' ' + (vals[i] + q.have) + ' ' + q.u).join('，'), 330, 168);
          x.done(math ? R.learn(o) : null);
          return;
        }
        const q = o.rows[bad], v = R.judgeRow(q, vals[bad]);
        panel.querySelector('[data-row="' + bad + '"]').classList.add('bad');
        x.wrong(v === 'less' ? q.name + '不够做 ' + o.n + ' ' + one + '呀' : q.name + '拿多啦，用不完', 330, 168);
        setTimeout(() => { panel.querySelectorAll('.bad').forEach(b => b.classList.remove('bad')); showBask(null); x.busy = false; x.enable(true); }, 1600);
      }, 400 + o.rows.length * 600);
    });
  }

  /* ── 动手的三种 ── */
  const STATION = {};
  const TOOLS = { broom: 'broom', iron: 'iron', soil: 'trowel', bed: 'trowel', shell: 'cloth', clock: 'cloth', counter: 'cloth', pole: 'cloth' };
  const ART = 'left:302px;top:196px';

  /* 点一下放一个：点物件上哪里都行，放到离手指最近的空位 */
  STATION.pieces = function (x, s) {
    const art = x.put(A.base(s.base), ART, 'wk-art');
    const spots = A.BASE[s.base].spots(s.k).map(p => ({ p, on: false }));
    let left = s.k;
    const cnt = x.put(A.icon(s.piece, 40) + ' 还有 <b>' + left + '</b> 个', '', 'wk-left');
    spots.forEach(sp => { sp.el = h('i', { class: 'wk-dot', style: 'left:' + sp.p[0] + 'px;top:' + sp.p[1] + 'px' }); art.append(sp.el); });
    const tap = h('div', { class: 'wk-tap', 'data-tap': '1' });
    tap.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!left) return;
      const p0 = App.toStage(e.clientX, e.clientY), o0 = App.stageOf(art);
      const px = p0.x - o0.x, py = p0.y - o0.y;      // 手机竖拿时画面转了 90 度，用画面坐标比远近
      let best = null, bd = 1e9;
      spots.forEach(sp => { if (sp.on) return; const d = Math.hypot(sp.p[0] - px, sp.p[1] - py); if (d < bd) { bd = d; best = sp; } });
      if (!best) return;
      best.on = true; best.el.classList.add('on');
      const fx = 70 - (302 + best.p[0]), fy = 330 - (196 + best.p[1]);   // 从左边“还有几个”那里飞过来
      best.el.innerHTML = '<span class="wk-in1" style="--fx:' + fx + 'px;--fy:' + fy + 'px">' + A.icon(s.piece, 52) + '</span>';
      sfx.pop(); left--;   // 不让整个物件缩放：缩放时下一下会点偏
      cnt.querySelector('b').textContent = left;
      if (!left) { setTimeout(() => art.classList.add('shine'), 400); x.pop(512, 330); x.say('做好啦！', 330, 120); x.enable(true); }
    });
    art.append(tap);
    x.say(s.say, 330, 120);
    x.bun(860);
    x.go('好了 ▸', () => x.done(), true);
  };

  /* 画圈：在物件上转 2 圈，脏的变干净、绳子绕上去 */
  STATION.rub = function (x, s) {
    const art = x.put(A.rub(s.art), ART + ';--p:0', 'wk-art');
    const ring = x.put('<svg width="110" height="110"><circle cx="55" cy="55" r="46" fill="#fff" stroke="#ffe0ea" stroke-width="12"/><circle class="pr" cx="55" cy="55" r="46" fill="none" stroke="#ff8fab" stroke-width="12" stroke-dasharray="289" stroke-dashoffset="289" stroke-linecap="round" transform="rotate(-90 55 55)"/></svg><b>🌀</b>', 'left:752px;top:250px', 'wk-ring');
    const pr = ring.querySelector('.pr');
    const hint = x.put('<i></i><span>👆</span>', '', 'wk-hint');
    const tool = h('div', { class: 'wk-tool', html: A.tool(TOOLS[s.art]) }); art.append(tool);
    let trail = 0;
    let turned = 0, last = null, doneOnce = false;
    const pad = h('div', { class: 'wk-tap', 'data-pad': '1' });
    const move = e => {
      const p0 = App.toStage(e.clientX, e.clientY), o0 = App.stageOf(art);
      const lx = p0.x - o0.x, ly = p0.y - o0.y;
      const a = Math.atan2(ly - A.H / 2, lx - A.W / 2);
      if (last !== null) { let d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; turned += Math.min(Math.abs(d), 1); }
      last = a;
      tool.style.left = (lx - 32) + 'px'; tool.style.top = (ly - 32) + 'px'; tool.style.opacity = '1';
      const p = Math.min(1, turned / (4 * Math.PI));
      art.style.setProperty('--p', p.toFixed(3));
      pr.setAttribute('stroke-dashoffset', String(289 * (1 - p)));
      if (hint.parentNode && turned > 0.6) hint.remove();
      if (++trail % 5 === 0 && p < 1) { const sp = h('i', { class: 'wk-spark', style: 'left:' + lx + 'px;top:' + ly + 'px' }, '✨'); art.append(sp); setTimeout(() => sp.remove(), 700); }
      if (p >= 1 && !doneOnce) { doneOnce = true; tool.style.opacity = '0'; x.pop(512, 330); x.say('好啦！亮亮的～', 330, 120); x.enable(true); }
    };
    pad.addEventListener('pointerdown', e => { e.preventDefault(); last = null; try { pad.setPointerCapture(e.pointerId); } catch (er) { /* 忽略 */ } move(e); });
    pad.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') move(e); });
    pad.addEventListener('pointerup', () => { last = null; });
    art.append(pad);
    x.say(s.say, 330, 120);
    x.bun(860);
    x.go('好了 ▸', () => x.done(), true);
  };

  /* 按住：按着不放慢慢满（放开就停，进度留着） */
  STATION.hold = function (x, s) {
    const art = x.put(A.hold(s.art), ART + ';--p:0', 'wk-art');
    const marks = [...art.querySelectorAll('[style*="--i"]')];
    const bar = x.put('<i></i>', '--c:' + (s.fill || '#ff8fab'), 'wk-bar');
    let p = 0, timer = null, last = 0, doneOnce = false;
    const tick = () => {
      const now = performance.now(); p = Math.min(1, p + (now - last) / 2600); last = now;
      art.style.setProperty('--p', p.toFixed(3)); bar.firstChild.style.width = (p * 100) + '%';
      marks.forEach((m, i) => m.classList.toggle('yes', p >= (i + 1) / marks.length - 0.001));
      if (p >= 1 && !doneOnce) { doneOnce = true; stop(); x.pop(512, 330); x.say('成功啦！', 330, 120); x.enable(true); btn.disabled = true; }
    };
    function stop() { clearInterval(timer); timer = null; art.classList.remove('on'); btn.classList.remove('on'); if (x.bunEl) x.bunEl.classList.remove('cheer'); }
    function start(e) { e.preventDefault(); if (doneOnce || timer) return; last = performance.now(); art.classList.add('on'); btn.classList.add('on'); if (x.bunEl) x.bunEl.classList.add('cheer'); timer = setInterval(tick, 40); sfx.tap(); }
    const btn = h('button', { class: 'wk-hold', 'data-hold': '1', onpointerdown: start, onpointerup: stop, onpointerleave: stop, onpointercancel: stop }, '按住 ✋');
    x.scene.append(btn);
    const pad = h('div', { class: 'wk-tap', 'data-holdart': '1', onpointerdown: start, onpointerup: stop, onpointerleave: stop, onpointercancel: stop });   // 直接按住画面里的东西也行
    art.append(pad);
    App.onLeave(stop);
    x.say(s.say, 330, 120);
    x.bun(40, 120);
    x.go('好了 ▸', () => x.done(), true);
  };

  /* 回归检查（?check）：点放步骤里，点哪个空位就放到哪个空位。电脑和手机竖拿（画面转 90 度）都要对。
   * 起因：手机上草莓放不上去、竖拿时放错位置，两次都是“手机上点不准”。 */
  App.extraChecks = App.extraChecks || [];
  App.extraChecks.push(function () {
    let pass = 0; const fail = [];
    const stage = document.getElementById('stage'), keep = stage.style.transform;
    [false, true].forEach(turn => {
      document.body.classList.toggle('turned', turn);
      stage.style.transform = (turn ? 'rotate(90deg) ' : '') + 'scale(.45)';
      Object.keys(R.JOBS).forEach(jobId => {
        ['before', 'after'].forEach((k, si) => {
          if (R.JOBS[jobId][k].t !== 'pieces') return;
          App.screens.work(jobId, si ? 3 : 0);
          const tap = document.querySelector('[data-tap]'), dots = [...document.querySelectorAll('.wk-dot')];
          const order = dots.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % dots.length) - ((b * 7 + 3) % dots.length));
          order.forEach(i => {
            const r = dots[i].getBoundingClientRect();
            tap.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
            if (dots[i].classList.contains('on')) pass++; else fail.push((turn ? '手机竖拿' : '电脑') + ' ' + jobId + ' ' + k + '：点第 ' + (i + 1) + ' 个空位没放上');
          });
          if (document.querySelector('[data-go]').disabled) fail.push(jobId + ' ' + k + '：放满了按钮还是灰的'); else pass++;
        });
      });
    });
    document.body.classList.remove('turned'); stage.style.transform = keep; WK = null;
    window.dispatchEvent(new Event('resize'));
    return { pass, fail };
  });
})();
